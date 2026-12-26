# DocNexus

DocNexus is a retrieval-augmented document Q&A platform built for internal team use. Upload documents, ask questions in natural language, and get answers that cite the exact page they came from — every claim traceable back to a source you can open with one click.

Beyond chat, DocNexus includes role-based access control across four permission tiers, a team-management system, a knowledge graph that visualizes entities and relationships extracted from your documents, and a full audit log of administrative actions.

---

## Table of Contents

- [Features](#features)
- [Product Demo](#product-demo)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Role Model](#role-model)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Testing & Quality Checks](#testing--quality-checks)
- [Evaluation Benchmarks](#evaluation-benchmarks)
- [Project Structure](#project-structure)
- [Known Limitations](#known-limitations)
- [Contributing](#contributing)
- [Author](#author)

---

## Product Demo

[![Watch the DocNexus Product Showcase Video](docnexus-film/public/textures/live/dashboard-full.png)](docnexus-film/out/promo.mp4)

- **Promo Video:** [Watch / Download `promo.mp4`](docnexus-film/out/promo.mp4) (15.7 MB, built with Remotion in [`docnexus-film/`](docnexus-film/))
- **No-BGM Variant (SFX only):** [Download `promo-nobgm.mp4`](docnexus-film/out/promo-nobgm.mp4) (15.7 MB)

<details>
<summary>More Screenshots</summary>

| Grounded Chat | Knowledge Graph |
|---|---|
| ![Grounded Chat](docnexus-film/public/textures/live/chat-full.png) | ![Knowledge Graph](docnexus-film/public/textures/live/graph-full.png) |

</details>

---

## Features

- **Grounded chat.** Ask a question and get an answer with inline citations (`[1]`, `[2]`) linked to the exact page of the source document. Click a citation to preview the passage before opening the full PDF.
- **Multi-format document ingestion.** Upload PDF, Word (`.docx`/`.doc`), PowerPoint (`.pptx`/`.ppt`), or plain text/Markdown files. Non-PDF formats are converted to PDF on upload via LibreOffice so every document has consistent page numbers and viewing.
- **Access-controlled documents.** Every document is scoped as **Private** (uploader only), **Team** (uploader's team), or **Public** (everyone). Visibility and search scoping are enforced server-side.
- **Knowledge graph.** Entities and relationships are extracted from uploaded chunks via a local Ollama model and rendered as an interactive, force-directed graph where you can inspect nodes and traverse connections.
- **Team and user management.** Admins manage the workspace; Team Leaders manage membership and roles within their own team. Destructive actions (promoting to Admin, deleting teams, deleting users) require explicit confirmation.
- **Audit log.** Uploads, deletes, role changes, and team changes are recorded with actor, timestamp, and before/after context — visible to Admins under **Audit Log**.
- **Dark mode.** Full light/dark theming across the interface.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript 6, Vite 8, Tailwind CSS v4, Zustand, React Router v7, Axios, `react-force-graph-2d`, `lucide-react` |
| Backend | FastAPI (Python 3.12), Pydantic Settings, JWT auth (`python-jose`), `passlib` + `bcrypt` |
| Database | MongoDB (`pymongo`) |
| Object Storage | MinIO (S3-compatible via `boto3`) |
| Chat LLM | Groq (`llama-3.3-70b-versatile`) — answer generation and chat titles |
| Graph Extraction LLM | Ollama (`qwen2.5:3b`), self-hosted — entity/relationship extraction |
| Embeddings | `sentence-transformers` (`BAAI/bge-small-en-v1.5`), local inference |
| Document Parsing | `pdfplumber` (text + page numbers); LibreOffice headless (non-PDF → PDF conversion) |
| Email / OTP | Resend (`resend`) |
| Containerization | Podman / `podman-compose` |

---

## Architecture

```text
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   Frontend   │ ───▶  │   Backend    │ ───▶  │   MongoDB    │
│ React + Vite │       │   FastAPI    │       │    (data)    │
└──────────────┘       └───────┬──────┘       └──────────────┘
                               │
               ┌───────────────┼───────────────┬──────────────┐
               ▼               ▼               ▼              ▼
         ┌─────────┐    ┌───────────┐   ┌────────────┐ ┌───────────┐
         │  MinIO  │    │   Groq    │   │   Ollama   │ │ Sentence- │
         │ (S3 obj │    │  (chat    │   │ (local LLM │ │ Transform │
         │ storage)│    │  answers, │   │  for graph │ │  (local   │
         │         │    │  titles)  │   │ extraction)│ │ embeddings│
         └─────────┘    └───────────┘   └────────────┘ └───────────┘
```

Two LLM providers are split deliberately by task:

- **Groq** (`llama-3.3-70b-versatile`) generates grounded chat answers and conversation titles.
- **Ollama** (`qwen2.5:3b`, self-hosted) extracts entities and relationships from document chunks into the knowledge graph without incurring hosted API calls.

**How a question gets answered:** the query is embedded locally and matched using hybrid search (vector + keyword, Min-Max normalized with weighted fusion) scoped to documents the requesting user can access. Top chunks are passed to Groq with instructions to cite every claim as `[n]`. The backend parses citations and returns both the answer and its source metadata together.

**How a document becomes searchable:** non-PDF uploads are converted to PDF via LibreOffice, parsed page-by-page with `pdfplumber`, chunked, embedded with `BAAI/bge-small-en-v1.5`, stored in MongoDB, and processed through Ollama to populate knowledge-graph nodes and edges.

---

## Role Model

| Role | Permissions |
|---|---|
| **Member** | Upload Private documents only. Chat and view Graph (Public + own team content). No team management access. |
| **Senior Member** | Same as Member, plus upload to Team scope. |
| **Team Leader** | Same as Senior Member, plus upload to Public scope and manage roles within **their own team only** (Member / Senior Member / Team Leader). |
| **Admin** | Full workspace access: manage all teams and users, promote users (including to Admin), delete users/teams (cascading), and view the audit log. |

Server-side invariants:
- No user (including Admin) can change their own role.
- Team Leaders can only manage members already on their own team.
- Deleting a user removes their account and **Private** documents only; Team/Public documents remain.
- Deleting a team cascades to remove its members, their Private documents, and that team's **Team**-scope documents.

---

## Prerequisites

- [Podman](https://podman.io/) and `podman-compose` (or Docker / Docker Compose)
- Python 3.12+ (for local backend execution, seeding, or running tests)
- Node.js 22+ and npm (for local frontend development)
- A [Groq API key](https://console.groq.com/)
- Optional: [Resend API key](https://resend.com/) if testing OTP email delivery

---

## Getting Started

### 1. Clone and configure environment files

```bash
git clone <repo-url>
cd DocNexus
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` and replace placeholder values — at minimum set `GROQ_API_KEY`, `JWT_SECRET_KEY`, `MINIO_ROOT_USER`, and `MINIO_ROOT_PASSWORD`. Never commit `.env` files.

### 2. Prepare the embedding model (one-time for offline container builds)

The backend `Dockerfile` copies `backend/hf_cache/` and sets `HF_HUB_OFFLINE=1` so the container runs without downloading models at startup.

```bash
pip install sentence-transformers
python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('BAAI/bge-small-en-v1.5')"
python -c "from huggingface_hub import constants; print(constants.HF_HUB_CACHE)"
```

Copy the printed cache directory to `backend/hf_cache`:

```bash
cp -r <printed-path> backend/hf_cache
```

*(When running the backend outside a container without `backend/hf_cache`, `embedding_service.py` automatically falls back to downloading `BAAI/bge-small-en-v1.5`.)*

### 3. Build and start services with Podman Compose

```bash
podman-compose build
podman-compose up -d
```

First build installs LibreOffice and PyTorch, so it may take several minutes.

Pull the local graph-extraction model into Ollama once the container is running:

```bash
podman exec ollama ollama pull qwen2.5:3b
```

Service URLs:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`
- MinIO Console: `http://localhost:9001`
- Ollama API: `http://localhost:11434`

### 4. Bootstrap initial team and admin account (optional)

With MongoDB running:

```bash
python seed_db.py
```

This creates the default `Engineering` team and an initial admin user (`admin@docnexus.com` / `Admin@123456`). **Change this password immediately in any shared or production environment.**

### 5. Local frontend development (optional)

```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example / Default |
|---|---|---|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017` |
| `DATABASE_NAME` | MongoDB database name | `docnexus` |
| `ENDPOINT_URL` | Internal S3/MinIO endpoint | `http://localhost:9000` |
| `PUBLIC_ENDPOINT_URL` | Public S3/MinIO endpoint for presigned URLs | `http://localhost:9000` |
| `MINIO_ROOT_USER` | MinIO access key | `admin` |
| `MINIO_ROOT_PASSWORD` | MinIO secret key | *(change in production)* |
| `JWT_SECRET_KEY` | Secret used to sign JWT tokens | *(strong random string)* |
| `JWT_ALGORITHM` | JWT signing algorithm | `HS256` |
| `JWT_EXPIRE_MINUTES` | JWT lifetime in minutes | `1440` |
| `SMTP_HOST` / `SMTP_PORT` | SMTP host and port settings | `smtp.gmail.com` / `587` |
| `SMTP_EMAIL` / `SMTP_PASSWORD` | SMTP credentials | *(placeholder)* |
| `OTP_EXPIRE_MINUTES` | OTP expiry window (minutes) | `10` |
| `RESEND_API_KEY` | Resend API key for OTP emails | *(your key)* |
| `GROQ_API_KEY` | Groq API key for chat answers & titles | *(your key)* |
| `GEMINI_API_KEY` | Optional Gemini API key | *(placeholder)* |
| `OLLAMA_URL` | Ollama server URL | `http://localhost:11434` |
| `VECTOR_WEIGHT` | Hybrid search vector score weight | `0.8` |
| `KEYWORD_WEIGHT` | Hybrid search keyword score weight | `0.2` |
| `VECTOR_CANDIDATE` | Vector candidate pool size | `100` |
| `KEYWORD_CANDIDATE` | Keyword candidate pool size | `100` |
| `NO_PROXY` / `no_proxy` | Bypass corporate proxy for internal services | `minio,mongo,localhost,127.0.0.1,ollama` |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Base URL of the FastAPI backend | `http://localhost:8000` |

> **Security note:** `podman-compose.yml` reads `MINIO_ROOT_USER` and `MINIO_ROOT_PASSWORD` from your shell or root `.env` file, falling back to development defaults (`admin` / `changeme123`) if unset. Always override them outside local development.

---

## Testing & Quality Checks

### Backend

With MongoDB running and `backend/.env` configured:

```bash
cd backend
pytest
```

MongoDB connectivity smoke test at repo root:

```bash
pytest test_db.py
```

### Frontend

```bash
cd frontend
npm run lint
npm run build
```

---

## Evaluation Benchmarks

The `evaluation/` directory contains scripts and results from benchmarking the retrieval and RAG pipeline against **BEIR SciFact** (5,183 indexed documents, 300 evaluated queries, `BAAI/bge-small-en-v1.5`, top-10 cutoff). See [evaluation/reports/Final_Report.md](evaluation/reports/Final_Report.md) for the full breakdown.

| Configuration | Recall@10 | MRR@10 | nDCG@10 |
|---|---:|---:|---:|
| Vector Baseline | 0.8567 | 0.6845 | 0.7257 |
| Weighted Fusion (80/20) | 0.8500 | 0.6896 | 0.7280 |
| **Final Hybrid (100+100 candidates, Min-Max, 80/20)** | **0.8600** | **0.6893** | **0.7302** |

End-to-end RAG evaluation (50 samples, Groq Llama generation & judge):
- **Faithfulness:** `0.8840`
- **Relevance:** `1.0000`

---

## Project Structure

```text
DocNexus/
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── backend/
│   ├── app/
│   │   ├── config/            # Pydantic settings
│   │   ├── core/              # Logging setup
│   │   ├── database/          # MongoDB client & collections
│   │   ├── dependencies/      # FastAPI auth dependency
│   │   ├── modules/           # Role definitions
│   │   ├── prompts/           # LLM prompt templates
│   │   ├── routes/            # FastAPI routers (auth, teams, documents, chat, graph, audit)
│   │   ├── schemas/           # Pydantic request/response models
│   │   ├── services/          # Business logic (embeddings, search, S3, graph, audit, etc.)
│   │   ├── utils/             # ID generation, password hashing, validation
│   │   └── main.py            # FastAPI entrypoint
│   ├── tests/                 # Pytest integration/unit test suite
│   ├── Dockerfile
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/               # Axios client & resource modules
│   │   ├── components/        # UI components (chat, common, documents, graph)
│   │   ├── constants/         # Shared constants
│   │   ├── hooks/             # Custom React hooks
│   │   ├── layouts/           # Auth, Dashboard, and Sidebar layouts
│   │   ├── pages/             # Route-level pages
│   │   ├── routes/            # Router & route guards
│   │   ├── store/             # Zustand state stores
│   │   ├── types/             # TypeScript definitions
│   │   └── utils/             # Helper utilities
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── evaluation/
│   ├── benchmark/             # SciFact download script & datasets
│   ├── reports/               # Evaluation reports
│   └── scripts/               # Retrieval & RAG evaluation scripts
├── docnexus-film/             # Standalone Remotion product showcase video project
├── podman-compose.yml         # Local multi-container stack
├── seed_db.py                 # Database bootstrap script
└── test_db.py                 # MongoDB connectivity smoke test
```

---

## Known Limitations

- **Private documents are excluded from the knowledge graph.** Graph nodes do not currently store an owner field, so Private document entities are excluded rather than risking cross-user leakage.
- **Cascading deletes are not transactional.** MongoDB transactions require a replica set. Deletes are ordered to minimize orphan risk, but a mid-cascade failure may require manual cleanup.
- **`GET /teams/` is unauthenticated.** Unlike `/auth/teams`, it returns team names and IDs without requiring auth (used for read-only dropdowns).
- **Non-PDF conversion latency.** Converting Word/PowerPoint files via LibreOffice adds cold-start overhead on upload.
- **Test coverage gaps.** `backend/tests/test_otp_service.py` and `backend/tests/test_send_otp.py` are placeholder stubs, and backend tests require a running MongoDB instance.
- **Default dev seed credentials.** `seed_db.py` creates a default admin account for local bootstrap; do not use it unchanged in production.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, coding conventions, and pull request guidelines.

---

## Author

Built by **Ujjwal Kaushik** (`UjjwalK`) during a 6-week internship (23 June 2026 – 04 August 2026).
