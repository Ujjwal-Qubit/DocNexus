from pydantic import BaseModel


class TeamCreateRequest(BaseModel):
    team_name: str