import json
import csv

from pymongo import MongoClient
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

# --------------------------
# MONGODB
# --------------------------

client = MongoClient("mongodb://localhost:27017")

db = client["DocNexus"]

collection = db["benchmark_chunks"]

# --------------------------
# MODEL
# --------------------------

print("Loading model...")

model = SentenceTransformer(
    "BAAI/bge-small-en-v1.5"
)

# --------------------------
# LOAD CHUNKS
# --------------------------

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

print(f"Loaded {len(documents)} benchmark chunks")

# --------------------------
# HELPERS
# --------------------------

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

        r["Score"] = (
            r["Score"] - min_score
        ) / (
            max_score - min_score
        )

    return results


def vector_search(
    query_embedding,
    top_k=100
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
    top_k=100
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
            top_k=100
        )
    )

    keyword_raw = keyword_search(
        query,
        top_k=100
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

    for result in vector_results:

        merged[result["Document_Id"]] = {
            "Score": (
                result["Score"] * vector_weight
            )
        }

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

# --------------------------
# LOAD QUERIES
# --------------------------

query_lookup = {}

with open(
    "../benchmark/scifact/queries.jsonl",
    encoding="utf-8"
) as f:

    for line in f:

        query = json.loads(line)

        query_lookup[query["_id"]] = query["text"]

# --------------------------
# LOAD CORPUS
# --------------------------

corpus_lookup = {}

with open(
    "../benchmark/scifact/corpus.jsonl",
    encoding="utf-8"
) as f:

    for line in f:

        doc = json.loads(line)

        corpus_lookup[doc["_id"]] = {
            "title": doc["title"],
            "text": doc["text"]
        }

# --------------------------
# BUILD DATASET
# --------------------------

dataset = []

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
        ground_truth_doc = row["corpus-id"]

        query_text = query_lookup[query_id]

        retrieved = hybrid_search(query_text)

        retrieved_doc = None

        if len(retrieved) > 0:

            retrieved_doc = retrieved[0]["Document_Id"]

        retrieved_title = ""
        retrieved_text = ""

        if (
            retrieved_doc is not None
            and retrieved_doc in corpus_lookup
        ):
            retrieved_title = corpus_lookup[
                retrieved_doc
            ]["title"]

            retrieved_text = corpus_lookup[
                retrieved_doc
            ]["text"]

        dataset.append({
            "query_id": query_id,

            "query": query_text,

            "ground_truth_doc": ground_truth_doc,

            "ground_truth_title":
                corpus_lookup[
                    ground_truth_doc
                ]["title"],

            "ground_truth_text":
                corpus_lookup[
                    ground_truth_doc
                ]["text"],

            "retrieved_doc": retrieved_doc,

            "retrieved_title": retrieved_title,

            "retrieved_text": retrieved_text,

            "hit": (
                retrieved_doc == ground_truth_doc
            )
        })

        if len(dataset) == 50:
            break

# --------------------------
# SAVE
# --------------------------

with open(
    "../benchmark/scifact/eval_dataset.json",
    "w",
    encoding="utf-8"
) as f:

    json.dump(
        dataset,
        f,
        indent=2,
        ensure_ascii=False
    )

hits = sum(
    1 for item in dataset
    if item["hit"]
)

print()
print(f"Records: {len(dataset)}")
print(f"Hits: {hits}")
print(f"Hit Rate: {hits / len(dataset):.2%}")

print()
print("First Record:")
print(
    json.dumps(
        dataset[0],
        indent=2
    )
)