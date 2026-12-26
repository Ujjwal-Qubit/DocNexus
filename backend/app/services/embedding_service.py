import os
from pathlib import Path
from sentence_transformers import SentenceTransformer

# Locate local hf_cache if bundled with repository
_backend_dir = Path(__file__).resolve().parent.parent.parent
_snapshot_dir = (
    _backend_dir
    / "hf_cache"
    / "hub"
    / "models--BAAI--bge-small-en-v1.5"
    / "snapshots"
    / "5c38ec7c405ec4b44b94cc5a9bb96e735b38267a"
)

if _snapshot_dir.exists():
    os.environ["HF_HUB_OFFLINE"] = "1"
    model_name_or_path = str(_snapshot_dir)
else:
    model_name_or_path = "BAAI/bge-small-en-v1.5"

model = SentenceTransformer(model_name_or_path)

def generate_embedding(text: str):

    embedding = model.encode(
        text,
        normalize_embeddings=True
    )

    return embedding.tolist()
