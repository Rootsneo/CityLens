from services.gemini import llm
from services.pexels import get_place_image

from prompts.lumi_prompt import LUMI_SYSTEM_PROMPT
from prompts.itinerary_prompt import ITINERARY_PROMPT

from schemas.itinerary_schema import ItineraryResponse

structured_llm = llm.with_structured_output(ItineraryResponse)

def generate_itinerary(
    city,
    duration,
    interests,
    memory=""
):

    prompt = f"""
    {LUMI_SYSTEM_PROMPT}

    {ITINERARY_PROMPT}

    Memory:
    {memory}

    City:
    {city}

    Duration:
    {duration}

    Interests:
    {interests}
    """

    itinerary = structured_llm.invoke(prompt)

    for place in itinerary.places:
        image_url = get_place_image(
            f"{place.name} {city}"
        )

        place.image = image_url
    
    return itinerary