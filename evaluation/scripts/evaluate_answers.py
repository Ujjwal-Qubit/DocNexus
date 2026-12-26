import json
import os

from dotenv import load_dotenv
from groq import Groq

# --------------------------------
# CONFIG
# --------------------------------

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise RuntimeError("GROQ_API_KEY environment variable is required.")

client = Groq(
    api_key=GROQ_API_KEY
)

JUDGE_MODEL = "llama-3.3-70b-versatile"

# --------------------------------
# LOAD DATASET
# --------------------------------

with open(
    "../benchmark/scifact/eval_dataset_with_answers.json",
    encoding="utf-8"
) as f:

    dataset = json.load(f)

print(
    f"Loaded {len(dataset)} records"
)

# --------------------------------
# EVALUATION
# --------------------------------

faithfulness_total = 0.0
relevance_total = 0.0

results = []

for index, record in enumerate(dataset):

    prompt = f"""
You are evaluating a RAG system.

Query:
{record['query']}

Retrieved Context:
{record['retrieved_text']}

Generated Answer:
{record['generated_answer']}

Evaluate:

1. Faithfulness
- Is the answer supported by the retrieved context?
- Score from 0.0 to 1.0

2. Relevance
- Does the answer address the query?
- Score from 0.0 to 1.0

Return ONLY valid JSON.

{{
  "faithfulness": 0.0,
  "relevance": 0.0,
  "reason": "short explanation"
}}
"""

    try:

        response = client.chat.completions.create(
            model=JUDGE_MODEL,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0,
            response_format={"type": "json_object"}
        )

        result = json.loads(
            response.choices[0].message.content
        )

        faithfulness = float(
            result["faithfulness"]
        )

        relevance = float(
            result["relevance"]
        )

        faithfulness_total += faithfulness
        relevance_total += relevance

        record["evaluation"] = result

        results.append(record)

        print(
            f"[{index+1}/{len(dataset)}] "
            f"Faithfulness={faithfulness:.2f} "
            f"Relevance={relevance:.2f}"
        )

    except Exception as e:

        print(
            f"[{index+1}/{len(dataset)}] ERROR: {e}"
        )

# --------------------------------
# SAVE RESULTS
# --------------------------------

with open(
    "../benchmark/scifact/eval_results.json",
    "w",
    encoding="utf-8"
) as f:

    json.dump(
        results,
        f,
        indent=2,
        ensure_ascii=False
    )

# --------------------------------
# SUMMARY
# --------------------------------

count = len(results)

if count > 0:

    avg_faithfulness = (
        faithfulness_total / count
    )

    avg_relevance = (
        relevance_total / count
    )

    print()
    print("=== EVALUATION SUMMARY ===")
    print(
        f"Samples Evaluated: {count}"
    )
    print(
        f"Average Faithfulness: "
        f"{avg_faithfulness:.4f}"
    )
    print(
        f"Average Relevance: "
        f"{avg_relevance:.4f}"
    )

print()
print(
    "Saved: "
    "../benchmark/scifact/eval_results.json"
)