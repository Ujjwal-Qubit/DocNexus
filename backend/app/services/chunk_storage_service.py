from datetime import datetime, timezone

from app.database.mongodb import (
    document_chunks_collection
)

from app.utils.id_generator import (
    generate_chunk_id
)

from app.services.embedding_service import (
    generate_embedding
)

def store_document_chunks(
    document_id: str,
    document_name: str,
    chunks: list,
    page_number: int,
    team_id: str | None,
    user_id: str,
    access_level: str
):
    
    for index, chunk in enumerate(chunks):

        document_chunks_collection.insert_one({

            "Chunk_Id": generate_chunk_id(),

            "Document_Id": document_id,
            "Document_Name": document_name,

            "Chunk_Index": index,

            "Chunk_Text": chunk,
            "Chunk_Length": len(chunk),

            "Embedding": generate_embedding(chunk),

            "Page_Number": page_number,

            "Team_Id": team_id,
            "User_Id": user_id,

            "Access_Level": access_level,

            "Created_At": datetime.now(timezone.utc)
        })