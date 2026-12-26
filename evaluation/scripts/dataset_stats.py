import json

doc_count = sum(
    1 for _ in open(
        "../benchmark/scifact/corpus.jsonl",
        encoding="utf-8"
    )
)

query_count = sum(
    1 for _ in open(
        "../benchmark/scifact/queries.jsonl",
        encoding="utf-8"
    )
)

print(f"Documents: {doc_count}")
print(f"Queries: {query_count}")
