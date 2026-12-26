import re

def normalize_entity_name(name: str) -> str:
    normalized = name.lower().strip()

    normalized = re.sub(r"[^a-z0-9\s]", "", normalized)
    normalized = re.sub(r"\s+", "_", normalized)

    return normalized