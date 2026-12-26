# Contributing to DocNexus

Thank you for your interest in contributing to DocNexus!

## Development Setup

1. Fork the repository and create a branch from `main`.
2. Copy environment templates:
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env`
3. Start MongoDB, MinIO, and Ollama (see [README.md](README.md) for `podman-compose` instructions).
4. Never commit `.env` files, API keys, credentials, or local caches.

## Before Opening a Pull Request

- Keep changes focused and preserve the existing architecture.
- Run frontend checks:
  ```bash
  cd frontend
  npm run lint
  npm run build
  ```
- Run backend tests (requires MongoDB):
  ```bash
  cd backend
  pytest
  ```
- Do not include generated caches (`graphify-out/`, `.cache/`, `.remotion/`, `node_modules/`, `.venv/`).
- Update `README.md` or `.env.example` if your change introduces new configuration or behavior.

## Security

If you discover a security vulnerability or accidentally exposed credential, please report it privately to the repository maintainer instead of opening a public issue.
