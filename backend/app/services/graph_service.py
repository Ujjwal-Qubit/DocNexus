from app.database.mongodb import (
    knowledge_nodes_collection,
    knowledge_edges_collection
)


class GraphService:

    @staticmethod
    async def get_graph(current_user: dict):
        """
        PRIVATE-document nodes carry no owner field (only Document_Id,
        Team_Id, Access_Level), so there's no way to scope them to the
        uploader — they're excluded from the graph entirely rather than
        risk showing them to the wrong person. Only PUBLIC nodes and
        TEAM nodes belonging to the caller's own team are returned.
        Admins see all TEAM nodes, matching the same "Admin sees every
        team's shared content" pattern used for documents.
        """
        if current_user["role"] == "Admin":
            node_query = {
                "$or": [
                    {"Access_Level": "PUBLIC"},
                    {"Access_Level": "TEAM"},
                ]
            }
        else:
            node_query = {
                "$or": [
                    {"Access_Level": "PUBLIC"},
                    {
                        "Access_Level": "TEAM",
                        "Team_Id": current_user["team_id"],
                    },
                ]
            }

        db_nodes = list(
            knowledge_nodes_collection.find(node_query, {"_id": 0})
        )

        visible_ids = {node["Object_Id"] for node in db_nodes}

        nodes = [
            {
                "id": node["Object_Id"],
                "label": node["Name"],
                "type": node["Type"],
            }
            for node in db_nodes
        ]

        # An edge is only shown if BOTH endpoints are visible — otherwise
        # it'd point at a node the caller can't see, which is either a
        # dead link on the frontend or an accidental leak of the node's
        # existence via the edge's label.
        db_links = knowledge_edges_collection.find({}, {"_id": 0})

        links = [
            {
                "source": edge["Source_Node_Id"],
                "target": edge["Target_Node_Id"],
                "label": edge["Relationship_Type"],
            }
            for edge in db_links
            if edge["Source_Node_Id"] in visible_ids
            and edge["Target_Node_Id"] in visible_ids
        ]

        return {
            "nodes": nodes,
            "links": links,
        }
