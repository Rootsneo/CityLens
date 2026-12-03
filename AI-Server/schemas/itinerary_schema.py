from pydantic import BaseModel

class Place(BaseModel):
    name: str
    description: str
    latitude: float
    longitude: float
    estimatedTime: str
    image: str = ""

class ItineraryResponse(BaseModel):
    type: str
    mood: str
    title: str
    city: str
    duration: str
    lumiMessage: str
    places: list[Place]