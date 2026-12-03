from pydantic import BaseModel
from typing import Literal

class LandmarkResponse(BaseModel):
    type: Literal["landmark"]

    mood: str

    placeName: str

    category: Literal[
        "monument",
        "restaurant",
        "cafe",
        "museum",
        "beach",
        "temple",
        "other"
    ]

    latitude: float
    longitude: float

    lumiMessage: str