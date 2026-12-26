from pymongo import MongoClient
from app.config.settings import settings

client = MongoClient(settings.MONGO_URI)

db = client[settings.DATABASE_NAME]

users_collection = db["Users"]
teams_collection = db["Teams"]
otp_collection = db["OTPs"]
documents_collection = db["Documents"]
document_chunks_collection = db["DocumentChunks"]
knowledge_nodes_collection = db["Knowledge_Nodes"]
knowledge_edges_collection = db["Knowledge_Edges"]
conversation_collection = db["Conversation"]
conversation_messages_collection = db["ConversationMessages"]
audit_log_collection = db["AuditLog"]
