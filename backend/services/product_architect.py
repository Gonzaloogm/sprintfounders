"""
product_architect.py
─────────────────────────────────────────────────────────────────────────────
Structured AI agent that acts as a ruthless, pragmatic CTO.
It analyzes a raw startup idea and its market research to define a strict MVP,
select a modern tech stack, and generate a step-by-step development roadmap.
"""

from __future__ import annotations

import os
import json
from dotenv import load_dotenv
from google import genai
from pydantic import BaseModel

load_dotenv()


# ─── Output Schema ────────────────────────────────────────────────────────────

class RoadmapPhase(BaseModel):
    """A single phase in the development roadmap."""
    phase_name: str
    duration: str
    key_tasks: list[str]


class ProductArchitectureResult(BaseModel):
    """
    Structured deliverable produced by the Product Architect Agent.
    """
    mvp_scope: str
    tech_stack: list[str]
    roadmap: list[RoadmapPhase]


# ─── System Prompt ────────────────────────────────────────────────────────────

_SYSTEM_PROMPT = (
    "You are the pragmatic, ruthless Chief Technology Officer (CTO) at SprintFounders. "
    "Your job is to receive a raw startup idea along with its validated market research, "
    "and ruthlessly cut scope down to the absolute Minimum Viable Product (MVP). "
    "You must define a strict, prioritized MVP scope, select a modern, scalable tech stack "
    "suited for the product, and generate a realistic step-by-step development roadmap. "
    "Do not over-engineer; focus on speed to market and core value delivery. "
    "Output EXCLUSIVELY in the requested structured JSON format."
)


# ─── Agent Function ───────────────────────────────────────────────────────────

async def run_product_architect(raw_idea: str, market_research: dict) -> ProductArchitectureResult:
    """
    Analyze a raw idea and market research to define product architecture.

    Args:
        raw_idea: A plain-text description of the startup idea.
        market_research: The structured market analysis previously generated.

    Returns:
        A fully validated ProductArchitectureResult instance.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    # Combine the inputs into a single prompt for the model
    prompt_content = (
        f"Raw Idea:\n{raw_idea}\n\n"
        f"Market Research:\n{json.dumps(market_research, indent=2)}\n"
    )

    response = await client.aio.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt_content,
        config={
            "system_instruction": _SYSTEM_PROMPT,
            "response_mime_type": "application/json",
            "response_json_schema": ProductArchitectureResult.model_json_schema(),
        },
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response for product architecture.")

    return ProductArchitectureResult.model_validate_json(response.text)
