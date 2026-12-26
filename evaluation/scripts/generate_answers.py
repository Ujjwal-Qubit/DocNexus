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

MODEL_NAME = "llama-3.1-8b-instant"

# --------------------------------
# LOAD DATASET
# --------------------------------

with open(
    "../benchmark/scifact/eval_dataset.json",
    encoding="utf-8"
) as f:

    dataset = json.load(f)

for index, record in enumerate(dataset):

    query = record["query"]

    context = record["retrieved_text"]

    prompt = f"""
Answer the claim using ONLY the provided context.

Claim:
{query}

Context:
{context}

Provide a short factual answer.
"""

    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0
    )

    answer = response.choices[0].message.content

    record["generated_answer"] = answer

with open(
    "../benchmark/scifact/eval_dataset_with_answers.json",
    "w",
    encoding="utf-8"
) as f:

    json.dump(
        dataset,
        f,
        indent=2,
        ensure_ascii=False
    )