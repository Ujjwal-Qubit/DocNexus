import json

# Load first query
query_lookup = {}

with open(
    "../benchmark/scifact/queries.jsonl",
    encoding="utf-8"
) as f:

    for line in f:
        q = json.loads(line)
        query_lookup[q["_id"]] = q

# Load first qrel
ground_truth_doc = None
query_id = None

with open(
    "../benchmark/scifact/qrels/test.tsv",
    encoding="utf-8"
) as f:

    next(f)

    row = f.readline().strip().split("\t")

    query_id = row[0]
    ground_truth_doc = row[1]

print("Query ID:", query_id)
print("Ground Truth Doc:", ground_truth_doc)

# Find corpus document
with open(
    "../benchmark/scifact/corpus.jsonl",
    encoding="utf-8"
) as f:

    for line in f:

        doc = json.loads(line)

        if doc["_id"] == ground_truth_doc:

            print()
            print("QUERY:")
            print(query_lookup[query_id]["text"])

            print()
            print("DOCUMENT TITLE:")
            print(doc["title"])

            print()
            print("DOCUMENT TEXT:")
            print(doc["text"][:1000])

            break