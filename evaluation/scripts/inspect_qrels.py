import csv

with open("../benchmark/scifact/qrels/test.tsv", "r", encoding="utf-8") as f:
    reader = csv.DictReader(f, delimiter="\t")

    print("=== SAMPLE QRELS ===")

    for i, row in enumerate(reader):
        print(row)

        if i == 4:
            break