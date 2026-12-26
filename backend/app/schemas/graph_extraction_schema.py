from pydantic import BaseModel
from typing import List, Dict, Any

class ExtractedEntity(BaseModel):
    name: str
    type: str
    properties: Dict[str, Any] = {}


class ExtractedRelationship(BaseModel):
    source: str
    target: str
    relationship_type: str
    confidence_score: float


class GraphExtractionResponse(BaseModel):
    entities: List[ExtractedEntity]
    relationships: List[ExtractedRelationship]