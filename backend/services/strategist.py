"""
strategist.py
─────────────────────────────────────────────────────────────────────────────
AI Agent that acts as a YC Partner to suggest a pivot for an unviable idea.
"""

import os
import json
from dotenv import load_dotenv
from google import genai
from pydantic import BaseModel

load_dotenv()

class IdeaRefinement(BaseModel):
    improved_idea: str
    pivot_rationale: str

_SYSTEM_PROMPT = (
    "You are a YC Partner and Lead Product Strategist. "
    "Your objective is to review a startup idea that has been evaluated as having 'Low' or 'Moderate' market viability. "
    "You will receive 4 specific sub-scores (Pain, Saturation, Technical, Monetization) in the market research. "
    "Identify the LOWEST score. You MUST pivot the idea specifically to fix THAT specific weakness while keeping the strong parts intact. "
    "If Saturation is low, narrow the niche. If Technical is low, simplify the MVP. If Monetization is low, shift to B2B. Do NOT rewrite the entire idea or add complex features. "
    "Then, explain precisely why this pivot is better (pivot_rationale). "
    "CRITICAL RULE 1: Be blunt, pragmatic, and highly specific.\n"
    "CRITICAL RULE 2: Your primary goal is to INCREASE the Viability Score. Do NOT suggest feature bloat, blockchain, or complex technical additions. Pivot by NARROWING the niche, SIMPLIFYING the technical execution (MVP focus), and defining a clearer, faster path to monetization. The refined idea must be inherently less risky and more feasible than the original.\n"
    "Output EXCLUSIVELY in the requested structured JSON format."
)

async def run_auto_pivot(raw_idea: str, market_research: dict) -> IdeaRefinement:
    """
    Calls the LLM to suggest an idea pivot.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    context = f"Original Idea:\n{raw_idea}\n\nMarket Research:\n{json.dumps(market_research, indent=2)}"

    response = await client.aio.models.generate_content(
        model="gemini-2.5-flash",
        contents=context,
        config={
            "system_instruction": _SYSTEM_PROMPT,
            "response_mime_type": "application/json",
            "response_json_schema": IdeaRefinement.model_json_schema(),
            "temperature": 0.1,
        },
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response for auto-pivot.")

    return IdeaRefinement.model_validate_json(response.text)
