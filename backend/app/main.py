import os
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException
from pymongo import MongoClient
from app.database.mongodb import db
from app.routes.auth_routes import router as auth_router
from app.routes.team_routes import router as team_router
from app.routes.document_routes import router as document_router
from app.routes.chat_routes import router as search_router
from app.routes.graph_routes import router as graph_router
from app.services.s3_service import s3_client, BUCKET_NAME
from fastapi.middleware.cors import CORSMiddleware
from app.routes.audit_routes import router as audit_router

load_dotenv()

app = FastAPI(title = "DocNexus API")

BUCKET_NAME = "bucket1"

app.include_router(audit_router)
app.include_router(search_router)
app.include_router(document_router)
app.include_router(auth_router)
app.include_router(team_router)
app.include_router(graph_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

mongo_client = MongoClient(os.getenv("MONGODB_URL") or os.getenv("MONGO_URI", "mongodb://localhost:27017"))
db = mongo_client["DocNexus"]
collection = db["files"]

def create_bucket():
    try:
        existing = s3_client.list_buckets()
        buckets = [b["Name"] for b in existing["Buckets"]]
        if BUCKET_NAME not in buckets:
            s3_client.create_bucket(Bucket=BUCKET_NAME)
    except Exception as e:
        print(f"Warning: S3 bucket initialization skipped at startup: {e}")

create_bucket()

@app.get("/bucket-test")
def bucket_test():

    response = s3_client.list_buckets()

    return response

@app.get("/")
def root():
    return {"message": "DocNexus Backend Running"}

@app.get("/db-test")
def db_test():
    db.command("ping")
    return{"message": "MongoDB Connected Successfully"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    file_path = file.filename

    with open(file_path, "wb") as f:
        f.write(await file.read())
    
    s3_client.upload_file(
        Filename = file_path,
        Bucket = BUCKET_NAME,
        Key = file.filename
    )

    metadata = {
        "FileName": file.filename,
        "Bucket": BUCKET_NAME
    }

    collection.insert_one(metadata)

    os.remove(file_path)

    return {
        "message": "File Uploaded Successfully",
        "file": file.filename
    }

@app.delete("/delete/{filename}")
def delete_file(filename: str):

    file_doc = collection.find_one({"FileName": filename})

    if not file_doc:
        raise HTTPException(status_code=404, detail="File not found in the database!")
    
    try:
        s3_client.delete_object(
            Bucket=BUCKET_NAME,
            Key=filename
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"MiniO Deletion Failed: {str(e)}")
    
    collection.delete_one({"FileName": filename})
        
    return{
        "message": f"{filename} is successfully deleted from the database."
    }
