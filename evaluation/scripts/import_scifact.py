import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"

sys.path.append(str(BACKEND))

from pymongo import MongoClient

MONGO_URI = "YOUR_MONGO_URI"
DATABASE_NAME = "YOUR_DATABASE_NAME"

client = MongoClient("mongodb://localhost:27017")
db = client["DocNexus"]
from sentence_transformers import SentenceTransformer

collection = db["benchmark_chunks"]

model = SentenceTransformer(
    "BAAI/bge-small-en-v1.5"
)

collection.delete_many({})

with open(
    "../benchmark/scifact/corpus.jsonl",
    "r",
    encoding="utf-8"
) as f:

    for idx, line in enumerate(f, start=1):

        doc = json.loads(line)

        text = f"{doc.get('title', '')}\n{doc.get('text', '')}"

        embedding = model.encode(
            text,
            normalize_embeddings=True
        ).tolist()

        collection.insert_one({
            "Chunk_Id": f"SCI_CHK_{idx}",
            "Document_Id": doc["_id"],
            "Document_Name": doc.get("title", ""),
            "Chunk_Text": text,
            "Embedding": embedding,
            "Access_Level": "PUBLIC"
        })