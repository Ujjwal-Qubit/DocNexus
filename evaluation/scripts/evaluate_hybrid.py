import json
import csv
import math

from pymongo import MongoClient
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

client = MongoClient("mongodb://localhost:27017")
db = client["DocNexus"]

collection = db["benchmark_chunks"]

print("Loading model...")

model = SentenceTransformer(
    "BAAI/bge-small-en-v1.5"
)

collection = db["benchmark_chunks"]

documents = list(
    collection.find(
        {},
        {
            "_id": 0,
            "Document_Id": 1,
            "Embedding": 1
        }
    )
)

print(f"Loaded {len(documents)} documents")

def cosine_sim(vec1, vec2):

    return cosine_similarity(
        [vec1],
        [vec2]
    )[0][0]

def normalize_score(results):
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
        r["Score"] = (r["Score"] - min_score) / (max_score - min_score)

    return results

def vector_search(
    query_embedding,
     top_k=50
):

    results = []

    for doc in documents:

        score = cosine_sim(
            query_embedding,
            doc["Embedding"]
        )

        results.append({
            "Document_Id": doc["Document_Id"],
            "Score": float(score)
        })

    results.sort(
        key=lambda x: x["Score"],
        reverse=True
    )

    return results[:top_k]

def keyword_search(
    query,
    top_k=50
):

    results = list(
        collection.find(
            {
                "$text": {
                    "$search": query
                }
            },
            {
                "_id": 0,
                "Document_Id": 1,
                "score": {
                    "$meta": "textScore"
                }
            }
        ).sort(
            [("score", {"$meta": "textScore"})]
        ).limit(top_k)
    )

    return results

def hybrid_search(
    query,
    vector_weight=0.8,
    keyword_weight=0.2
):

    query_embedding = model.encode(
        query,
        normalize_embeddings=True
    )

    vector_results = normalize_score(
        vector_search(
            query_embedding,
            top_k=50
        )
    )

    keyword_raw = keyword_search(
        query,
        top_k=50
    )

    keyword_results = []

    for r in keyword_raw:

        keyword_results.append({
            "Document_Id": r["Document_Id"],
            "Score": float(r["score"])
        })

    keyword_results = normalize_score(
        keyword_results
    )

    merged = {}

    # VECTOR RESULTS

    for result in vector_results:

        merged[result["Document_Id"]] = {
            "Score": (
                result["Score"] * vector_weight
            )
        }

    # KEYWORD RESULTS

    for result in keyword_results:

        doc_id = result["Document_Id"]

        keyword_score = (
            result["Score"] * keyword_weight
        )

        if doc_id in merged:

            merged[doc_id]["Score"] += keyword_score

        else:

            merged[doc_id] = {
                "Score": keyword_score
            }

    final_results = []

    for doc_id, data in merged.items():

        final_results.append({
            "Document_Id": doc_id,
            "Score": data["Score"]
        })

    final_results.sort(
        key=lambda x: x["Score"],
        reverse=True
    )

    return final_results[:10]

def evaluate_weights(
    vector_weight,
    keyword_weight
):

    hits = 0
    total = 0
    mrr_total = 0.0
    ndcg_total = 0.0

    for query in queries:

        query_id = query["_id"]

        if query_id not in ground_truth:
            continue

        results = hybrid_search(
            query["text"],
            vector_weight,
            keyword_weight)

        dcg = 0.0

        for rank, result in enumerate(results, start=1):

            doc_id = result["Document_Id"]

            if doc_id in ground_truth[query_id]:

                mrr_total += (1 / rank)

                hits += 1

                dcg = 1 / math.log2(rank + 1)

                break

        ndcg_total += dcg

        total += 1

        if total % 100 == 0:
            print(f"Processed {total}")

    return (
        hits / total,
        mrr_total / total,
        ndcg_total / total
    )

def evaluate_rrf():

    hits = 0
    total = 0
    mrr_total = 0.0
    ndcg_total = 0.0

    for query in queries:

        query_id = query["_id"]

        if query_id not in ground_truth:
            continue

        results = rrf_search(
            query["text"]
        )

        dcg = 0.0

        for rank, result in enumerate(results, start=1):

            doc_id = result["Document_Id"]

            if doc_id in ground_truth[query_id]:

                mrr_total += (1 / rank)

                hits += 1

                dcg = 1 / math.log2(rank + 1)

                break

        ndcg_total += dcg

        total += 1

    return (
        hits / total,
        mrr_total / total,
        ndcg_total / total
    )

def rrf_search(
    query,
    k=60
):

    query_embedding = model.encode(
        query,
        normalize_embeddings=True
    )

    vector_results = vector_search(
        query_embedding,
        top_k=50
    )

    keyword_raw = keyword_search(
        query,
        top_k=50
    )

    scores = {}

    # Vector ranks
    for rank, result in enumerate(
        vector_results,
        start=1
    ):

        doc_id = result["Document_Id"]

        scores[doc_id] = (
            scores.get(doc_id, 0)
            + 1 / (k + rank)
        )

    # Keyword ranks
    for rank, result in enumerate(
        keyword_raw,
        start=1
    ):

        doc_id = result["Document_Id"]

        scores[doc_id] = (
            scores.get(doc_id, 0)
            + 1 / (k + rank)
        )

    results = []

    for doc_id, score in scores.items():

        results.append({
            "Document_Id": doc_id,
            "Score": score
        })

    results.sort(
        key=lambda x: x["Score"],
        reverse=True
    )

    return results[:10]

# Build qrels lookup
ground_truth = {}

with open(
    "../benchmark/scifact/qrels/test.tsv",
    encoding="utf-8"
) as f:

    reader = csv.DictReader(
        f,
        delimiter="\t"
    )

    for row in reader:

        query_id = row["query-id"]
        corpus_id = row["corpus-id"]

        if query_id not in ground_truth:
            ground_truth[query_id] = set()

        ground_truth[query_id].add(corpus_id)

print(f"Ground Truth Queries: {len(ground_truth)}")

# Load queries
queries = []

with open(
    "../benchmark/scifact/queries.jsonl",
    encoding="utf-8"
) as f:

    for line in f:
        queries.append(json.loads(line))

print(f"Loaded {len(queries)} queries")

experiments = [
    (0.8, 0.2),
]

for vw, kw in experiments:

    recall, mrr, ndcg = evaluate_weights(vw, kw)

    print()
    print(f"=== VECTOR {vw:.0%} / KEYWORD {kw:.0%} ===")
    print(f"Recall@10: {recall:.4f}")
    print(f"MRR@10: {mrr:.4f}")
    print(f"nDCG@10: {ndcg:.4f}")

