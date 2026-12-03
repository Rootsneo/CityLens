from services.gemini import llm

from prompts.lumi_prompt import LUMI_SYSTEM_PROMPT
from prompts.chat_prompt import CHAT_PROMPT

from schemas.chat_schema import ChatResponse

structured_llm = llm.with_structured_output(ChatResponse)

def chat_tool(user_message, memory=""):

    prompt = f"""
    {LUMI_SYSTEM_PROMPT}

    {CHAT_PROMPT}

    Memory:
    {memory}

    User Message:
    {user_message}
    """

    return structured_llm.invoke(prompt)