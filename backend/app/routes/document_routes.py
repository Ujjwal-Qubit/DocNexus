from datetime import datetime, timezone
from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException
)
import os
from io import BytesIO
from app.dependencies.auth import get_current_user
from app.database.mongodb import (
    teams_collection,
    documents_collection,
    document_chunks_collection
)
from uuid import uuid4
from app.utils.id_generator import generate_document_id
from app.services.s3_service import (
    s3_client,
    BUCKET_NAME
)
import tempfile
from app.services.pdf_parser_service import extract_text_from_pdf
from app.services.text_chunking_service import create_chunks
from app.services.chunk_storage_service import store_document_chunks
import os
from app.services.graph_extraction_service import (GraphExtractionService)
from app.database.mongodb import knowledge_nodes_collection
from app.database.mongodb import knowledge_edges_collection
from app.services.file_conversion_service import convert_to_pdf, is_supported
from fastapi.responses import StreamingResponse
from app.services.audit_service import log_audit

router = APIRouter(
    prefix= "/documents",
    tags=["Documents"]
)

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    access_level: str = Form(...),
    team_id: str = Form(None),
    current_user: dict = Depends(get_current_user)
):
    if not is_supported(file.filename):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Use PDF, Word, PowerPoint, or text.",
        )
    
    role = current_user["role"]

    base_name = os.path.splitext(file.filename)[0]
    unique_name = f"{uuid4()}_{base_name}.pdf"
    
    if access_level not in ["PUBLIC", "TEAM", "PRIVATE"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid access level"
    )

    if role == "Member" and access_level != "PRIVATE":
        raise HTTPException(
            status_code=403,
            detail="Members can only upload documents to Private Scope"
        )
    
    if (role == "Senior Member" and access_level not in ["TEAM", "PRIVATE"]):
        raise HTTPException(
           status_code=403,
           detail="Invalid Scope" 
        )

    if (role == "Team Leader" and access_level not in ["PUBLIC", "TEAM", "PRIVATE"]):
        raise HTTPException(
           status_code=403,
           detail="Invalid Scope" 
        )
    
    if (role == "Admin" and access_level not in ["PUBLIC", "TEAM", "PRIVATE"]):
        raise HTTPException(
           status_code=403,
           detail="Invalid Scope" 
        )
    
    if access_level == "TEAM":
        if role == "Admin":
            if not team_id:
                raise HTTPException(
                    status_code=400,
                    detail="Team Id Required"
                )
            

            team = teams_collection.find_one({
                "Team_Id" : team_id
            })

            if not team:
                raise HTTPException(
                    status_code=404,
                    detail="Team not found"
                )
            
            document_team_id = team_id

        else:
            document_team_id = current_user["team_id"]
        
        object_name = f"team/{document_team_id}/{unique_name}"

    elif access_level == "PRIVATE":

        document_team_id = None
        object_name = f"private/{current_user['user_id']}/{unique_name}"
    
    elif access_level == "PUBLIC":

        document_team_id = None
        object_name = f"public/{unique_name}"

    raw_bytes = await file.read()
    try:
        pdf_bytes = convert_to_pdf(raw_bytes, file.filename)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not convert file to PDF: {e}")

    try:
        s3_client.upload_fileobj(
            BytesIO(pdf_bytes),
            BUCKET_NAME,
            object_name
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    document_id = generate_document_id()

    documents_collection.insert_one({
    "Document_Id": document_id,
    "File_Name": file.filename,
    "Object_Name": object_name,
    "User_Id": current_user["user_id"],
    "Team_Id": document_team_id,
    "Bucket_Name": BUCKET_NAME,
    "Access_Level": access_level,
    "File_Size": file.size,
    "Uploaded_At": datetime.now(timezone.utc)
    })

    log_audit(
        actor_id=current_user["user_id"],
        actor_name=current_user["name"],
        action="document.upload",
        target_type="document",
        target_id=document_id,
        target_label=file.filename,
        after={
            "Access_Level": access_level,
            "Team_Id": document_team_id,
        },
    )

    with tempfile.NamedTemporaryFile(
        delete=False,
        suffix=".pdf"
    ) as temp_file:

        temp_file.write(pdf_bytes)
        temp_pdf_path = temp_file.name

    pages = extract_text_from_pdf(temp_pdf_path)

    if not pages:
        raise HTTPException(
            status_code=400,
            detail="No text found in PDF"
        )

    all_chunks = []

    for page in pages:

        chunks = create_chunks(
            page["text"]
        )

        if not chunks:
            continue

        all_chunks.extend([
            {
                "Chunk_Text": chunk
            }
            for chunk in chunks
        ])

        store_document_chunks(
            document_id=document_id,
            document_name=file.filename,
            chunks=chunks,
            page_number=page["page_number"],
            team_id=document_team_id,
            user_id=current_user["user_id"],
            access_level=access_level
        )
    
    await GraphExtractionService.process_document(
    document_id=document_id,
    team_id=document_team_id,
    access_level=access_level,
    chunks=all_chunks
    )

    os.remove(temp_pdf_path)

    return {
    "message": "Document uploaded successfully",
    "Document_Id": document_id,
    "Object_Name": object_name
    }

@router.get("/")
async def get_document(
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] == "Admin":
            documents = list(
                documents_collection.find(
                    {
                        "$or": [
                            {"Access_Level": "PUBLIC"},
                            {"Access_Level": "TEAM"},
                            {
                                "Access_Level": "PRIVATE",
                                "User_Id": current_user["user_id"]
                            }
                        ]
                    },
                    {"_id": 0}
                )
            )
            return documents
    else:
        documents = list(
                documents_collection.find(
                    {
                        "$or": [
                            {"Access_Level": "PUBLIC"},
                            {"Access_Level": "TEAM",
                             "Team_Id": current_user["team_id"]},
                            {
                                "Access_Level": "PRIVATE",
                                "User_Id": current_user["user_id"]
                            }
                        ]
                    },
                    {"_id": 0}
                )
            )
        return documents
    
@router.get("/{document_id}")
async def get_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    document = documents_collection.find_one(
        {"Document_Id" : document_id},
        {"_id": 0}
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document does not exist"
        )
    
    if document["Access_Level"] == "PRIVATE" and current_user["user_id"] != document["User_Id"]:
        raise HTTPException(
            status_code=403,
            detail="Access Denied"
        )
    elif document["Access_Level"] == "TEAM" and current_user["team_id"] != document["Team_Id"]:
        if (
            current_user["role"] != "Admin"
            and document["Team_Id"] != current_user["team_id"]
        ):
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )
    url = s3_client.generate_presigned_url(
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
        "Document_Id": document["Document_Id"],
        "File_Name": document["File_Name"],
        "Access_Level": document["Access_Level"],
        "Download_URL": url
    }

@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    document = documents_collection.find_one(
        {"Document_Id": document_id}
    )
    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    role = current_user["role"]

    if role == "Admin":
        if document["Access_Level"] == "PRIVATE":
            if document["User_Id"] != current_user["user_id"]:
                raise HTTPException(
                    status_code=403,
                    detail="Access denied"
                )
            
    elif role == "Team Leader":
        if document["Access_Level"] == "PUBLIC":
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )
        elif document["Access_Level"] == "TEAM":

            if document["Team_Id"] != current_user["team_id"]:
                raise HTTPException(
                    status_code=403,
                    detail="Access denied"
                )
        elif document["Access_Level"] == "PRIVATE":

            if document["User_Id"] != current_user["user_id"]:
                raise HTTPException(
                    status_code=403,
                    detail="Access denied"
                )
            
    elif role == "Senior Member":
        if document["Access_Level"] != "PRIVATE":
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )
        if document["User_Id"] != current_user["user_id"]:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )
        
    elif role == "Member":
        if document["Access_Level"] != "PRIVATE":
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )
        if document["User_Id"] != current_user["user_id"]:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    try:
        s3_client.delete_object(
            Bucket=document["Bucket_Name"],
            Key=document["Object_Name"]
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete object: {str(e)}"
        )

    documents_collection.delete_one(
        {"Document_Id": document_id}
    )

    document_chunks_collection.delete_many(
        {"Document_Id": document_id}
    )

    knowledge_edges_collection.delete_many(
    {
        "Document_Id": document_id
    }
    )

    knowledge_nodes_collection.delete_many(
        {
            "Document_Id": document_id
        }
    )

    # Audit: capture what the document WAS before it's gone for good —
    # this is the only record of it that survives the delete.
    log_audit(
        actor_id=current_user["user_id"],
        actor_name=current_user["name"],
        action="document.delete",
        target_type="document",
        target_id=document_id,
        target_label=document["File_Name"],
        before={
            "Access_Level": document["Access_Level"],
            "Team_Id": document.get("Team_Id"),
            "Owner_Id": document["User_Id"],
        },
    )

    return {
        "message": "Document deleted successfully"
    }

@router.get("/{document_id}/stream")
async def stream_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    document = documents_collection.find_one(
        {"Document_Id": document_id},
        {"_id": 0}
    )

    if not document:
        raise HTTPException(status_code=404, detail="Document does not exist")
    
    if document["Access_Level"] == "PRIVATE" and current_user["user_id"] != document["User_Id"]:
        raise HTTPException(status_code=403, detail="Access Denied")
    elif document["Access_Level"] == "TEAM":
        if (
            current_user["role"] != "Admin"
            and document["Team_Id"] != current_user["team_id"]
        ):
            raise HTTPException(status_code=403, detail="Access denied")

    try:
        s3_object = s3_client.get_object(
            Bucket=document["Bucket_Name"],
            Key=document["Object_Name"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not fetch document: {e}")

    return StreamingResponse(
        s3_object["Body"],
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="{document["File_Name"]}"'
        }
    )
