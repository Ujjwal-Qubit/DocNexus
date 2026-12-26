from fastapi import (
    APIRouter,
    Depends
)
from pydantic import BaseModel
from app.dependencies.auth import (
    get_current_user
)
from app.services.search_service import (hybrid_search)
from app.services.llm_service import (
    generate_answer,
    generate_chat_title
)
from app.schemas.chat_schema import SearchRequest
import re
from app.database.mongodb import (
    document_chunks_collection,
    documents_collection,
    conversation_messages_collection,
    conversation_collection
)
from datetime import (
    datetime,
    timezone,
)
from app.utils.id_generator import (generate_conversation_id)
from app.schemas.conversation_schema import CreateConversationRequest
from app.schemas.chat_message_schema import ChatMessageRequest
from app.services.s3_service import (s3_client)
from fastapi import HTTPException

from groq import Groq

from app.config.settings import settings

client = Groq(
    api_key=settings.GROQ_API_KEY
)

router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)

def iso(dt):
    if dt and dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat() if dt else None

@router.post("/")
async def search_documents(
    request: SearchRequest,
    current_user: dict = Depends(get_current_user)
):

    results = hybrid_search(
        request.query,
        current_user
    )

    if not results:
        return {
            "answer": "I could not find relevant information in the accessible documents.",
            "sources": []
        }

    best_score = results[0]["Score"]

    if best_score < 0.45:
        return {
            "answer": "I could not find relevant information in the accessible documents.",
            "sources": []
        }

    answer = generate_answer(
        request.query,
        results
    )

    used_citations = set(
        re.findall(r"\[(\d+)\]", answer)
    )

    sources = []

    for i, result in enumerate(results, start=1):

        if str(i) not in used_citations:
            continue

        chunk = result["Chunk"]

        sources.append({
            "citation": f"[{i}]",
            "chunk_id": chunk["Chunk_Id"],
            "document_id": chunk["Document_Id"],
            "document_name": chunk["Document_Name"],
            "page_number": chunk["Page_Number"],
            "chunk_text": chunk["Chunk_Text"]
        })

    return {
        "answer": answer,
        "sources": sources
    }

@router.get("/source/{chunk_id}")
async def get_source(
    chunk_id: str,
    current_user: dict = Depends(get_current_user)
):

    chunk = document_chunks_collection.find_one(
        {
            "Chunk_Id": chunk_id
        },
        {
            "_id": 0
        }
    )

    if not chunk:
        raise HTTPException(
            status_code=404,
            detail="Chunk not found"
        )

    document = documents_collection.find_one(
        {
            "Document_Id": chunk["Document_Id"]
        },
        {
            "_id": 0
        }
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    if current_user["role"] == "Admin":

        if (
            document["Access_Level"] == "PRIVATE"
            and document["User_Id"] != current_user["user_id"]
        ):
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    else:

        if (
            document["Access_Level"] == "PRIVATE"
            and document["User_Id"] != current_user["user_id"]
        ):
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

        if (
            document["Access_Level"] == "TEAM"
            and document["Team_Id"] != current_user["team_id"]
        ):
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    pdf_url = s3_client.generate_presigned_url(
        "get_object",
        Params={
            "Bucket": document["Bucket_Name"],
            "Key": document["Object_Name"],
            "ResponseContentType": "application/pdf",
            "ResponseContentDisposition": "inline"
        },
        ExpiresIn=3600
    )

    return {
        "chunk_id": chunk["Chunk_Id"],
        "document_id": chunk["Document_Id"],
        "document_name": chunk["Document_Name"],
        "page_number": chunk["Page_Number"],
        "chunk_text": chunk["Chunk_Text"],
        "pdf_url": pdf_url
    }

@router.post("/conversations")
async def create_conversation(
    data: CreateConversationRequest,
    current_user: dict = Depends(
        get_current_user
    )
):
    conversation_id = (
        generate_conversation_id()
    )

    conversation_collection.insert_one(
        {
            "Conversation_Id":
                conversation_id,

            "User_Id":
                current_user["user_id"],

            "Title":
                data.title or
                "New Chat",

            "Created_At":
                datetime.now(
                    timezone.utc
                ),

            "Updated_At":
                datetime.now(
                    timezone.utc
                ),
        }
    )

    return {
        "Conversation_Id":
            conversation_id
    }

@router.get("/conversations")
async def get_conversations(
    current_user: dict = Depends(
        get_current_user
    )
):
    conversations = list(
        conversation_collection.find(
            {
                "User_Id":
                    current_user["user_id"]
            },
            {
                "_id": 0
            }
        ).sort(
            "Updated_At",
            -1
        )
    )

    for c in conversations:
        c["Updated_At"] = iso(c.get("Updated_At"))
        c["Created_At"] = iso(c.get("Created_At"))

    return conversations

@router.get("/conversations/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    current_user: dict = Depends(
        get_current_user
    )
):
    conversation = (
        conversation_collection.find_one(
            {
                "Conversation_Id":
                    conversation_id,
                "User_Id":
                    current_user["user_id"]
            },
            {
                "_id": 0
            }
        )
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    messages = list(
        conversation_messages_collection.find(
            {
                "Conversation_Id":
                    conversation_id
            },
            {
                "_id": 0
            }
        ).sort(
            "Created_At",
            1
        )
    )

    return {
        "conversation": conversation,
        "messages": messages
    }

@router.post("/conversations/{conversation_id}/message")
async def send_message(
    conversation_id: str,
    request: ChatMessageRequest,
    current_user: dict = Depends(
        get_current_user
    )
):
    conversation = (
        conversation_collection.find_one(
            {
                "Conversation_Id":
                    conversation_id,
                "User_Id":
                    current_user["user_id"]
            }
        )
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )
    conversation_messages_collection.insert_one(
    {
        "Conversation_Id":
            conversation_id,

        "Role":
            "user",

        "Content":
            request.query,

        "Created_At":
            datetime.now(
                timezone.utc
            )
    }
    )

    refined_query = refine_query(
        request.query,
        conversation_id
    )

    results = hybrid_search(
        refined_query,
        current_user
    )

    if not results:
        answer = (
            "I could not find relevant information "
            "in the accessible documents."
        )

        sources = []

    else:
        best_score = results[0]["Score"]

        if best_score < 0.45:
            answer = (
                "I could not find relevant information "
                "in the accessible documents."
            )

            sources = []

        else:
            answer = generate_answer(
                request.query,
                results
            )

            used_citations = set(
                re.findall(
                    r"\[(\d+)\]", answer
                )
            )

            sources = []

            for i, result in enumerate(
                results,
                start=1
            ):
                if str(i) not in used_citations:
                    continue

                chunk = result["Chunk"]

                sources.append(
                    {
                        "citation": f"[{i}]",
                        "chunk_id": chunk["Chunk_Id"],
                        "document_id": chunk["Document_Id"],
                        "document_name": chunk["Document_Name"],
                        "page_number": chunk["Page_Number"],
                        "chunk_text": chunk["Chunk_Text"]
                    }
                )

    conversation_messages_collection.insert_one(
        {
            "Conversation_Id":
                conversation_id,

            "Role":
                "assistant",

            "Content":
                answer,

            "Sources":
                sources,

            "Created_At":
                datetime.now(
                    timezone.utc
                )
        }
    )

    update_data = {
        "Updated_At": datetime.now(
            timezone.utc
        ),
        "Last_Message": request.query
    }

    message_count = (
        conversation_messages_collection.count_documents(
            {
                "Conversation_Id":
                    conversation_id
            }
        )
    )

    if (
        conversation["Title"] == "New Chat"
        and message_count <= 2
    ):
        update_data["Title"] = (
            generate_chat_title(
                request.query
            )
        )

    conversation_collection.update_one(
        {
            "Conversation_Id":
                conversation_id
        },
        {
            "$set": update_data
        }
    )



    return {
        "answer": answer,
        "sources": sources
    }

@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: dict = Depends(
        get_current_user
    )
):
    conversation = conversation_collection.find_one(
        {
            "Conversation_Id": conversation_id,
            "User_Id": current_user["user_id"]
        }
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    conversation_collection.delete_one(
        {
            "Conversation_Id": conversation_id
        }
    )

    conversation_messages_collection.delete_many(
        {
            "Conversation_Id": conversation_id
        }
    )

    return {
        "message": "Conversation deleted"
    }

def refine_query(
    query: str,
    conversation_id: str
) -> str:
    """
    Rewrite the user's query into a retrieval-optimized,
    self-contained query using the last 5 chat messages.
    """

    messages = list(
        conversation_messages_collection.find(
            {
                "Conversation_Id": conversation_id
            },
            {
                "_id": 0,
                "Role": 1,
                "Content": 1
            }
        )
        .sort("Created_At", -1)
        .limit(5)
    )

    messages.reverse()

    history = "\n".join(
        [
            f"{msg['Role'].upper()}: {msg['Content']}"
            for msg in messages
        ]
    )

    prompt = f"""
You are an enterprise search query optimizer.

Your task is to transform the user's latest question into
a self-contained search query that maximizes retrieval quality.

Rules:

1. Preserve the user's intent exactly.
2. Use conversation history to resolve references.
3. Replace vague words such as:
   - it
   - this
   - that
   - they
   - them
   - he
   - she
   with the actual entity when possible.
4. Expand abbreviations only if the meaning is clear.
5. Add important keywords that may improve retrieval.
6. Keep all document names, project names, people names,
   policy names, and technical terms.
7. Do NOT answer the question.
8. Do NOT explain anything.
9. Return ONLY the rewritten search query.
10. If the query is already clear, return an improved version.

Conversation History:
{history}

Latest User Query:
{query}

Rewritten Search Query:
"""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0
        )

        refined_query = (
            response.choices[0]
            .message.content
            .strip()
        )

        return refined_query or query

    except Exception:
        return query