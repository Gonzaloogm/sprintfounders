import os
from dotenv import load_dotenv
from google import genai
from core.llm_utils import generate_content_with_retry

from pydantic import BaseModel

load_dotenv()

class ValidationResult(BaseModel):
    valid: bool
    message: str

_GUARDRAIL_PROMPT = (
    "You are a strict input validation guardrail for a B2B SaaS ideation platform. "
    "Analyze the following text submitted by a user. "
    "If the text is random gibberish (e.g., 'asdf', 'tester123'), a single meaningless word, highly offensive, "
    "or clearly completely unrelated to a business context or software request, "
    "return {'valid': false, 'message': 'Please provide a more coherent business idea or context.'}. "
    "If the text represents a reasonably valid idea, thought, or context that a business agent could analyze, "
    "even if it's brief, return {'valid': true, 'message': ''}."
)

async def validate_input(text: str) -> ValidationResult:
    """
    Evaluates incoming text using a fast LLM pass to block garbage data.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    response = await generate_content_with_retry(client,
        model="gemini-2.5-flash",
        contents=text,
        config={
            "system_instruction": _GUARDRAIL_PROMPT,
            "response_mime_type": "application/json",
            "response_json_schema": ValidationResult.model_json_schema(),
            "temperature": 0.0,
        },
    )

    if not response.text:
        # Fallback to safe if API flakes out on guardrail layer
        return ValidationResult(valid=True, message="")

    return ValidationResult.model_validate_json(response.text)
