from app.database.mongodb import (
    knowledge_nodes_collection,
    knowledge_edges_collection,
    document_chunks_collection,
    documents_collection,
    users_collection,
    teams_collection,
    conversation_collection,
    conversation_messages_collection,
    audit_log_collection
)


def _generate_next_id(collection, field_name, prefix):
    max_number = 0

    for doc in collection.find(
        {},
        {field_name: 1, "_id": 0}
    ):
        try:
            value = doc.get(field_name, "")
            number = int(value.replace(prefix, ""))
            max_number = max(max_number, number)
        except (ValueError, TypeError):
            continue

    return f"{prefix}{max_number + 1:03d}"


def generate_user_id():
    return _generate_next_id(
        users_collection,
        "User_Id",
        "USR"
    )


def generate_team_id():
    return _generate_next_id(
        teams_collection,
        "Team_Id",
        "TEAM"
    )


def generate_chunk_id():
    return _generate_next_id(
        document_chunks_collection,
        "Chunk_Id",
        "CHK"
    )


def generate_document_id():
    return _generate_next_id(
        documents_collection,
        "Document_Id",
        "DOC"
    )


def generate_node_id():
    return _generate_next_id(
        knowledge_nodes_collection,
        "Object_Id",
        "NODE"
    )


def generate_edge_id():
    return _generate_next_id(
        knowledge_edges_collection,
        "Object_Id",
        "EDGE"
    )


def generate_conversation_id():
    return _generate_next_id(
        conversation_collection,
        "Conversation_Id",
        "CHAT"
    )


def generate_audit_id():
    return _generate_next_id(
        audit_log_collection,
        "Audit_Id",
        "AUD"
    )