from pydantic import BaseModel

class ChatResponse(BaseModel):
    type: str
    mood: str
    lumiMessage: str