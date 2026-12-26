import numpy as np
from app.database.mongodb import (
    document_chunks_collection
)
from app.services.embedding_service import (
    generate_embedding
)
from app.config.settings import settings
import json
from bson import json_util

def extract_scopes(query: str):

    query_lower = query.lower()

    scopes = []

    if "@public" in query_lower:
        scopes.append("PUBLIC")

    if "@team" in query_lower:
        scopes.append("TEAM")

    if "@private" in query_lower:
        scopes.append("PRIVATE")

    cleaned_query = (
        query
        .replace("@public", "")
        .replace("@team", "")
        .replace("@private", "")
        .strip()
    )

    return scopes, cleaned_query

def cosine_similarity(vec1, vec2):

    vec1 = np.array(vec1)
    vec2 = np.array(vec2)

    return np.dot(vec1, vec2) / (
        np.linalg.norm(vec1)
        * np.linalg.norm(vec2)
    )

def get_access_filter(current_user):

    if current_user["role"] == "Admin":

        return {
            "$or": [
                {"Access_Level": "PUBLIC"},
                {"Access_Level": "TEAM"},
                {
                    "Access_Level": "PRIVATE",
                    "User_Id": current_user["user_id"]
                }
            ]
        }

    return {
        "$or": [
            {"Access_Level": "PUBLIC"},
            {
                "Access_Level": "TEAM",
                "Team_Id": current_user["team_id"]
            },
            {
                "Access_Level": "PRIVATE",
                "User_Id": current_user["user_id"]
            }
        ]
    }

def get_scope_filter(
    scopes: list,
    current_user: dict
):

    if not scopes:
        return get_access_filter(current_user)

    conditions = []

    if "PUBLIC" in scopes:
        conditions.append({
            "Access_Level": "PUBLIC"
        })

    if "TEAM" in scopes:

        if current_user["role"] == "Admin":

            conditions.append({
                "Access_Level": "TEAM"
            })

        else:

            conditions.append({
                "Access_Level": "TEAM",
                "Team_Id": current_user["team_id"]
            })

    if "PRIVATE" in scopes:

        conditions.append({
            "Access_Level": "PRIVATE",
            "User_Id": current_user["user_id"]
        })

    return {
        "$or": conditions
    }

def vector_search(
    query: str,
    search_filter: dict,
    top_k: int = 5
):

    query_embedding = generate_embedding(query)

    chunks = list(
        document_chunks_collection.find(
            search_filter,
            {"_id": 0}
        )
    )

    results = []

    for chunk in chunks:

        score = cosine_similarity(
            query_embedding,
            chunk["Embedding"]
        )

        results.append({
            "score": float(score),
            "chunk": chunk
        })

    results.sort(
        key=lambda x: x["score"],
        reverse=True
    )

    return results[:top_k]

def keyword_search(
    query: str,
    search_filter: dict,
    top_k: int = 5
):

    results = list(
        document_chunks_collection.find(
            {
                "$and": [
                    search_filter,
                    {
                        "$text": {
                            "$search": query
                        }
                    }
                ]
            },
            {
                "_id": 0,
                "score": {
                    "$meta": "textScore"
                }
            }
        ).sort(
            [("score", {"$meta": "textScore"})]
        ).limit(top_k)
    )

    return results

def min_max_normalize(results):

    if not results:
        return results

    scores = [r["Score"] for r in results]

    min_score = min(scores)
    max_score = max(scores)

    if min_score == max_score:

        for r in results:
            r["Score"] = 1.0

        return results

    for r in results:

        r["Score"] = (
            r["Score"] - min_score
        ) / (
            max_score - min_score
        )

    return results

def normalize_vector_results(results):

    normalized = []

    for result in results:

        normalized.append({
            "Chunk_Id": result["chunk"]["Chunk_Id"],
            "Score": result["score"],
            "Chunk": result["chunk"]
        })

    return normalized

def normalize_keyword_results(results):

    normalized = []

    for result in results:

        normalized.append({
            "Chunk_Id": result["Chunk_Id"],
            "Score": float(result["score"]),
            "Chunk": result
        })

    return normalized

def hybrid_search(
    query: str,
    current_user: dict,
    top_k: int = 5
):

    scopes, cleaned_query = extract_scopes(query)

    search_filter = get_scope_filter(
        scopes,
        current_user
    )

    vector_results = min_max_normalize(
        normalize_vector_results(
            vector_search(
                cleaned_query,
                search_filter,
                top_k = settings.VECTOR_CANDIDATE
            )
        )
    )

    keyword_results = min_max_normalize(
        normalize_keyword_results(
            keyword_search(
                cleaned_query,
                search_filter,
                top_k = settings.KEYWORD_CANDIDATE
            )
        )
    )

    merged = {}

    for result in vector_results:

        merged[result["Chunk_Id"]] = {
            "Chunk": result["Chunk"],
            "Score": (
                result["Score"]
                * settings.VECTOR_WEIGHT
            )
        }

    for result in keyword_results:

        chunk_id = result["Chunk_Id"]

        if chunk_id in merged:

            merged[chunk_id]["Score"] += (
                result["Score"]
                * settings.KEYWORD_WEIGHT
            )

        else:

            merged[chunk_id] = {
                "Chunk": result["Chunk"],
                "Score": result["Score"]
            }

    final_results = list(
        merged.values()
    )

    final_results.sort(
        key=lambda x: x["Score"],
        reverse=True
    )

    best_score = final_results[0]["Score"]

    if best_score < 0.45:
        return []

    if not final_results:
        return []

    return final_results[:top_k]