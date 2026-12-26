from pydantic import BaseModel


class UploadDocumentRequest(BaseModel):
    access_level: str
    team_id: str | None = None