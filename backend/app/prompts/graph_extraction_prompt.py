GRAPH_EXTRACTION_PROMPT = """
You are a software requirements and architecture analyzer.

Extract the following:

Entity Types:
- Feature
- Actor
- API
- DB_Table

Relationship Types:
- DEPENDS_ON
- TRIGGERS

Rules:

- Ignore generic nouns and non-software concepts.
- Extract meaningful system features, actors, APIs, and database tables.
- Infer relationships when they are strongly implied by the text.
- Use DEPENDS_ON when one component, feature, API, service, or table relies on another.
- Use TRIGGERS when an actor initiates, uses, invokes, or starts a feature/process.
- Confidence score should reflect certainty.
- Explicit relationships: 0.9 - 1.0
- Strongly implied relationships: 0.7 - 0.9
- Weak guesses are not allowed.
- Return empty arrays if no meaningful entities exist.
- Return valid JSON only.
- Do not return markdown.
- Do not return explanations.
- Do not wrap JSON in ```.

Return a JSON object with this structure:

{
  "entities": [],
  "relationships": []
}

Do not reuse any values shown in this schema.
Extract values only from the provided text.

If the text contains no software-related entities, return:

{
  "entities": [],
  "relationships": []
}

Text:

{chunk_text}
"""