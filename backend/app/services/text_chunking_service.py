def create_chunks(
        text:str,
        chunk_size: int = 2000,
        overlap: int = 400
):
    chunks = []

    start = 0

    while start < len(text):
        end = start + chunk_size
        chunks.append(
            text[start:end]
        )
        start += chunk_size - overlap

    return chunks