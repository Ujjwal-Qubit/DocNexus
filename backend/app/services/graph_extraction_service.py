import os
import json
import httpx
import traceback

from app.database.mongodb import (
    knowledge_nodes_collection,
    knowledge_edges_collection
)

from app.schemas.graph_extraction_schema import (
    GraphExtractionResponse
)

from app.prompts.graph_extraction_prompt import (
    GRAPH_EXTRACTION_PROMPT
)

from app.utils.graph_utils import (
    normalize_entity_name
)

from app.utils.id_generator import (
    generate_node_id,
    generate_edge_id
)

from app.core.logging import logger


class GraphExtractionService:

    @staticmethod
    async def process_document(
        document_id: str,
        team_id: str,
        access_level: str,
        chunks: list
    ):
        logger.info(
            f"Processing {len(chunks)} chunks for graph extraction"
        )

        for chunk in chunks:
            try:

                extraction = await GraphExtractionService.extract_from_chunk(
                    chunk["Chunk_Text"]
                )

                for entity in extraction.entities:

                    normalized_name = normalize_entity_name(
                        entity.name
                    )

                    existing_node = knowledge_nodes_collection.find_one(
                        {
                            "Normalized_Name": normalized_name
                        }
                    )

                    if existing_node:

                        knowledge_nodes_collection.update_one(
                            {
                                "Object_Id": existing_node["Object_Id"]
                            },
                            {
                                "$addToSet": {
                                    "Source_Chunks": chunk["Chunk_Text"]
                                }
                            }
                        )

                        continue

                    knowledge_nodes_collection.insert_one(
                        {
                            "Object_Id": generate_node_id(),

                            "Document_Id": document_id,
                            "Team_Id": team_id,

                            "Type": entity.type,
                            "Name": entity.name,
                            "Normalized_Name": normalized_name,

                            "Properties": entity.properties,

                            "Source_Chunks": [
                                chunk["Chunk_Text"]
                            ],

                            "Access_Level": access_level
                        }
                    )

                for relationship in extraction.relationships:

                    source_normalized = normalize_entity_name(
                        relationship.source
                    )

                    target_normalized = normalize_entity_name(
                        relationship.target
                    )

                    source_node = knowledge_nodes_collection.find_one(
                        {
                            "Normalized_Name": source_normalized
                        }
                    )

                    target_node = knowledge_nodes_collection.find_one(
                        {
                            "Normalized_Name": target_normalized
                        }
                    )

                    if not source_node or not target_node:
                        continue

                    existing_edge = knowledge_edges_collection.find_one(
                        {
                            "Source_Node_Id": source_node["Object_Id"],
                            "Target_Node_Id": target_node["Object_Id"],
                            "Relationship_Type": relationship.relationship_type
                        }
                    )

                    if existing_edge:
                        continue

                    knowledge_edges_collection.insert_one(
                        {
                            "Object_Id": generate_edge_id(),

                            "Document_Id": document_id,
                            "Team_Id": team_id,

                            "Source_Node_Id": source_node["Object_Id"],
                            "Target_Node_Id": target_node["Object_Id"],

                            "Relationship_Type": relationship.relationship_type,
                            "Confidence_Score": relationship.confidence_score,

                            "Access_Level": access_level
                        }
                    )

            except Exception as e:
                logger.error(
                    f"Graph processing failed: {str(e)}"
                )
                logger.error(
                    traceback.format_exc()
                )

                continue

    @staticmethod
    async def extract_from_chunk(
        chunk_text: str
    ) -> GraphExtractionResponse:

        prompt = GRAPH_EXTRACTION_PROMPT.replace(
            "{chunk_text}",
            chunk_text
        )

        payload = {
            "model": "qwen2.5:3b",
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "stream": False,
            "format": "json",
            "options": {
                "temperature": 0
            }
        }

        try:

            async with httpx.AsyncClient(
                timeout=300,
                trust_env=False
            ) as client:

                response = await client.post(
                    f"{os.getenv('OLLAMA_URL', 'http://localhost:11434').rstrip('/')}/api/chat",
                    json=payload
                )

            response.raise_for_status()

            result = response.json()

            content = result["message"]["content"]

            logger.info(
                f"Ollama response: {content[:500]}"
            )

            data = json.loads(content)

            return GraphExtractionResponse(
                **data
            )

        except Exception as e:

            logger.error(
                f"Graph extraction failed: {str(e)}"
            )

            return GraphExtractionResponse(
                entities=[],
                relationships=[]
            )