from groq import Groq

from app.config.settings import settings
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=settings.GROQ_API_KEY
)


def generate_answer(
    question: str,
    chunks: list
):
    context = ""

    for i, result in enumerate(chunks, start=1):

        chunk = result["Chunk"]

        context += f"""
[{i}]
Document: {chunk['Document_Name']}
Page: {chunk['Page_Number']}

{chunk['Chunk_Text']}
"""

    prompt = f"""
You are DocNexus AI.

Answer ONLY using the provided context.

VERY IMPORTANT:
- Every factual statement must have a citation.
- Use citations exactly like [1], [2], [3].
- Do NOT answer without citations.
- If multiple sources are used, cite all relevant citations.
- If the answer is not found in the context, respond exactly with:
"I could not find this information in the accessible documents."

Question:
{question}

Context:
{context}
"""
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

    return response.choices[0].message.content

def generate_chat_title(
    first_message: str
):
    prompt = f"""
Generate a very short chat title for the user's message.

Rules:
- Maximum 5 words.
- No quotation marks.
- No punctuation at the end.
- Return only the title.
- Make it concise and meaningful.

User Message:
{first_message}
"""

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

    return response.choices[0].message.content.strip()