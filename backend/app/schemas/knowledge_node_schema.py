from pydantic import BaseModel
from typing import Dict, Any


class KnowledgeNode(BaseModel):
    Object_Id: str

    Document_Id: str
    Team_Id: str

    Type: str
    Name: str
    Normalized_Name: str

    Properties: Dict[str, Any]

    Access_Level: str