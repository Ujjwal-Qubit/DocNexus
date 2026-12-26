import json
import os

from dotenv import load_dotenv
from deepeval import evaluate
from deepeval.metrics import (
    FaithfulnessMetric,
    AnswerRelevancyMetric
)
from deepeval.test_case import LLMTestCase
from groq_deepeval_model import (
    GroqDeepEvalModel
)

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise RuntimeError("GROQ_API_KEY environment variable is required.")

judge_model = GroqDeepEvalModel(
    model_name="llama-3.1-8b-instant",
    api_key=GROQ_API_KEY
)

faithfulness = FaithfulnessMetric(
    threshold=0.7,
    model=judge_model
)

answer_relevancy = AnswerRelevancyMetric(
    threshold=0.7,
    model=judge_model
)

with open(
    "../benchmark/scifact/eval_dataset_with_answers.json",
    encoding="utf-8"
) as f:

    dataset = json.load(f)

dataset = dataset[:1]

test_cases = []

for record in dataset:

    test_case = LLMTestCase(
        input=record["query"],
        actual_output=record["generated_answer"],
        retrieval_context=[
            record["retrieved_text"]
        ]
    )

    test_cases.append(test_case)

evaluate(
    test_cases=test_cases,
    metrics=[
        faithfulness,
        answer_relevancy
    ]
)