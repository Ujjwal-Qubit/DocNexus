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

print("Loading documents...")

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

hits = 0
total = 0
mrr_total = 0.0
ndcg_total = 0.0

for query in queries:

    query_id = query["_id"]

    if query_id not in ground_truth:
        continue

    query_embedding = model.encode(
        query["text"],
        normalize_embeddings=True
    )

    scores = []

    for doc in documents:

        score = cosine_similarity(
            [query_embedding],
            [doc["Embedding"]]
        )[0][0]

        scores.append(
            (
                doc["Document_Id"],
                score
            )
        )

    scores.sort(
        key=lambda x: x[1],
        reverse=True
    )

    found_rank = None
    dcg = 0.0

    for rank, (doc_id, _) in enumerate(scores[:10], start=1):

        if doc_id in ground_truth[query_id]:

            found_rank = rank

            hits += 1

            mrr_total += (1 / rank)

            dcg = 1 / math.log2(rank + 1)    
            
            break

    idcg = 1.0
    ndcg_total += (dcg / idcg)

    total += 1

    if total % 100 == 0:
        print(f"Processed {total}")

recall_at_10 = hits / total
mrr_at_10 = mrr_total / total
ndcg_at_10 = ndcg_total / total

print()
print(f"Queries Evaluated: {total}")
print(f"Hits: {hits}")
print(f"Recall@10: {recall_at_10:.4f}")
print(f"MRR@10: {mrr_at_10:.4f}")
print(f"nDCG@10: {ndcg_at_10:.4f}")