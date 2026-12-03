from services.gemini import llm

from prompts.lumi_prompt import LUMI_SYSTEM_PROMPT
from prompts.landmark_prompt import LANDMARK_PROMPT

from schemas.landmark_schema import LandmarkResponse

from langchain_core.messages import HumanMessage

structured_llm = llm.with_structured_output(
    LandmarkResponse
)


def analyze_landmark(
    image_url,
    latitude=None,
    longitude=None,
    memory=""
):

    prompt = f"""
    {LUMI_SYSTEM_PROMPT}

    {LANDMARK_PROMPT}

    Memory:
    {memory}

    User Latitude:
    {latitude}

    User Longitude:
    {longitude}
    """

    message = HumanMessage(
        content=[
            {
                "type": "text",
                "text": prompt
            },
            {
                "type": "image_url",
                "image_url": image_url
            }
        ]
    )

    return structured_llm.invoke([message])