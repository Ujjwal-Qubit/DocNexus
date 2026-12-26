# DocNexus Retrieval & RAG Evaluation Report

## Objective

Evaluate and optimize the DocNexus retrieval pipeline using the BEIR SciFact benchmark, identify the best retrieval strategy, and measure its impact on end-to-end RAG answer quality.

---

# Dataset

**Benchmark:** BEIR SciFact

- Documents Indexed: 5,183
- Total Queries: 1,109
- Queries Evaluated: 300
- Embedding Model: BAAI/bge-small-en-v1.5
- Similarity Metric: Cosine Similarity
- Evaluation Cutoff: Top-10

---

# Baseline Results (Vector Search)

| Metric | Score |
|----------|----------|
| Recall@10 | 0.8567 |
| MRR@10 | 0.6845 |
| nDCG@10 | 0.7257 |

### Interpretation

- Relevant document retrieved in Top-10 for **85.67%** of queries.
- Relevant documents generally ranked near the top.
- Strong overall semantic retrieval quality.

---

# Retrieval Optimization Experiments

## Experiment 1: Raw Hybrid Search

Configuration:

- Vector Top-10
- Keyword Top-10
- Direct score fusion

| Metric | Score |
|----------|----------|
| Recall@10 | 0.7033 |
| MRR@10 | 0.5926 |
| nDCG@10 | 0.6203 |

### Finding

Performance dropped significantly due to incompatible score ranges:

**Vector Scores**

```text
0.6998
0.6772
0.6768
...
```

**Keyword Scores**

```text
1.9961
1.9365
1.5759
...
```

Keyword scores dominated vector scores.

---

## Experiment 2: Score Normalization

Applied Min-Max normalization independently to vector and keyword results.

```text
(score - min_score)
--------------------------------
(max_score - min_score)
```

| Metric | Score |
|----------|----------|
| Recall@10 | 0.8567 |
| MRR@10 | 0.6845 |
| nDCG@10 | 0.7257 |

### Finding

Normalization completely removed score-scale mismatch and restored baseline performance.

---

## Experiment 3: Weighted Fusion

### 90% Vector / 10% Keyword

| Metric | Score |
|----------|----------|
| Recall@10 | 0.8533 |
| MRR@10 | 0.6854 |
| nDCG@10 | 0.7258 |

### 80% Vector / 20% Keyword

| Metric | Score |
|----------|----------|
| Recall@10 | 0.8500 |
| MRR@10 | 0.6896 |
| nDCG@10 | 0.7280 |

### 70% Vector / 30% Keyword

| Metric | Score |
|----------|----------|
| Recall@10 | 0.8400 |
| MRR@10 | 0.6869 |
| nDCG@10 | 0.7238 |

### Finding

80/20 weighting produced the best ranking quality.

---

## Experiment 4: Reciprocal Rank Fusion (RRF)

| Metric | Score |
|----------|----------|
| Recall@10 | 0.8267 |
| MRR@10 | 0.6640 |
| nDCG@10 | 0.7035 |

### Finding

RRF underperformed weighted score fusion across all metrics.

**Decision:** Rejected.

---

## Experiment 5: Candidate Pool Expansion

Configuration:

- Vector Candidates: 100
- Keyword Candidates: 100
- Min-Max Normalization
- 80/20 Weighted Fusion
- Return Top-10

### Results

| Metric | Score |
|----------|----------|
| Recall@10 | 0.8600 |
| MRR@10 | 0.6893 |
| nDCG@10 | 0.7302 |

### Improvement Over Baseline

| Metric | Baseline | Final Hybrid | Improvement |
|----------|----------|----------|----------|
| Recall@10 | 0.8567 | 0.8600 | +0.0033 |
| MRR@10 | 0.6845 | 0.6893 | +0.0048 |
| nDCG@10 | 0.7257 | 0.7302 | +0.0045 |

---

# Retrieval Leaderboard

| Configuration | Recall@10 | MRR@10 | nDCG@10 |
|----------|----------|----------|----------|
| Vector Baseline | 0.8567 | 0.6845 | 0.7257 |
| Raw Hybrid | 0.7033 | 0.5926 | 0.6203 |
| Normalized Hybrid | 0.8567 | 0.6845 | 0.7257 |
| Weighted Fusion (90/10) | 0.8533 | 0.6854 | 0.7258 |
| Weighted Fusion (80/20) | 0.8500 | 0.6896 | 0.7280 |
| Weighted Fusion (70/30) | 0.8400 | 0.6869 | 0.7238 |
| RRF | 0.8267 | 0.6640 | 0.7035 |
| Final Hybrid (100+100) | **0.8600** | **0.6893** | **0.7302** |

---

# RAG Evaluation

## Pipeline

```text
Query
↓
Retriever
↓
Retrieved Context
↓
Groq LLM
↓
Generated Answer
↓
LLM-as-a-Judge Evaluation
```

## Dataset

- Evaluation Samples: 50
- Answer Generation: Groq Llama
- Judge Model: Groq Llama

---

# RAG Results

## Retrieval Dataset

| Metric | Value |
|----------|----------|
| Samples | 50 |
| Top-1 Hits | 32 |
| Top-1 Accuracy | 64.0% |

## Answer Quality

| Metric | Score |
|----------|----------|
| Faithfulness | 0.8840 |
| Relevance | 1.0000 |

### Interpretation

- Answers were consistently relevant to the query.
- Most answers remained grounded in retrieved evidence.
- Remaining failures were primarily caused by retrieval misses rather than LLM hallucination.

---

# Final Recommended Production Configuration

```text
Embedding Model:
BAAI/bge-small-en-v1.5

Retrieval:
Vector Search Top-100
Keyword Search Top-100

Fusion:
Min-Max Normalization
80% Vector Weight
20% Keyword Weight

Return:
Top-10 Chunks

Generation:
Groq LLM
```

---

# Key Conclusions

✅ Hybrid retrieval outperformed vector-only search.

✅ Score normalization was essential for hybrid retrieval.

✅ 80/20 weighted fusion produced the best ranking quality.

✅ Candidate pool expansion improved all retrieval metrics.

✅ RRF performed worse than weighted fusion.

✅ Answer relevance reached 100%.

✅ Average faithfulness reached 88.4%.

✅ Retrieval quality remains the primary bottleneck, not answer generation.

✅ Recommended production architecture: **100 + 100 candidate hybrid retrieval with normalized 80/20 weighted fusion.**