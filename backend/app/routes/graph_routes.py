from fastapi import APIRouter, Depends, HTTPException

from app.dependencies.auth import get_current_user
from app.services.graph_service import GraphService
from app.database.mongodb import knowledge_nodes_collection
from app.database.mongodb import knowledge_edges_collection

router = APIRouter(
    prefix="/graph",
    tags=["Graph"]
)

@router.get("/")
async def get_graph(
    current_user: dict = Depends(get_current_user)
):
    return await GraphService.get_graph(current_user)

@router.get("/node/{node_id}")
async def get_node_details(
    node_id: str,
    current_user: dict = Depends(get_current_user)
):

    node = knowledge_nodes_collection.find_one(
        {
            "Object_Id": node_id
        },
        {
            "_id": 0
        }
    )

    if not node:
        raise HTTPException(status_code=404, detail="Node not found")

    # Same visibility rule as the list endpoint: PUBLIC is open, TEAM
    # requires matching team (or Admin), PRIVATE nodes don't exist in
    # this dataset by construction but are denied here too as a guard.
    if node["Access_Level"] == "PUBLIC":
        pass
    elif node["Access_Level"] == "TEAM":
        if (
            current_user["role"] != "Admin"
            and node.get("Team_Id") != current_user["team_id"]
        ):
            raise HTTPException(status_code=403, detail="Access denied")
    else:
        raise HTTPException(status_code=403, detail="Access denied")

    related_edges = list(
        knowledge_edges_collection.find(
            {
                "$or": [
                    {"Source_Node_Id": node_id},
                    {"Target_Node_Id": node_id}
                ]
            },
            {
                "_id": 0
            }
        )
    )

    return {
        "node": node,
        "relationships": related_edges
    }
