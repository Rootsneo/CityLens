from tools.chat import chat_tool
from tools.itinerary_tool import generate_itinerary
from tools.landmark_tool import analyze_landmark


ITINERARY_KEYWORDS = [
    "itinerary",
    "trip",
    "travel plan",
    "plan a trip",
    "plan my trip",
    "one day trip",
    "two day trip",
    "tour plan"
]


def is_itinerary_request(message: str):
    if not message:
        return False

    message = message.lower()

    return any(
        keyword in message
        for keyword in ITINERARY_KEYWORDS
    )


def route_request(
    user_id,
    message,
    image_url=None,
    latitude=None,
    longitude=None,
    memory=""
):

    # Landmark Scan

    if image_url:

        return analyze_landmark(
            image_url=image_url,
            latitude=latitude,
            longitude=longitude,
            memory=memory
        )

    # Itinerary Request

    if is_itinerary_request(message):

        return generate_itinerary(
            city="",
            duration="",
            interests=message,
            memory=memory
        )

    # Normal Chat

    return chat_tool(
        user_message=message,
        memory=memory
    )