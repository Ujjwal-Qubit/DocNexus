from pydantic import BaseModel


class KnowledgeEdge(BaseModel):
    Object_Id: str

    Document_Id: str
    Team_Id: str

    Source_Node_Id: str
    Target_Node_Id: str

    Relationship_Type: str
    Confidence_Score: float

    Access_Level: str