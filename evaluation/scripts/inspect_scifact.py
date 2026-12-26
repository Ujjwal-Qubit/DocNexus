import json

# Sample corpus document
with open("../benchmark/scifact/corpus.jsonl", "r", encoding="utf-8") as f:
    doc = json.loads(next(f))

print("\n=== SAMPLE DOCUMENT ===")
print(doc)

# Sample query
with open("../benchmark/scifact/queries.jsonl", "r", encoding="utf-8") as f:
    query = json.loads(next(f))

print("\n=== SAMPLE QUERY ===")
print(query)