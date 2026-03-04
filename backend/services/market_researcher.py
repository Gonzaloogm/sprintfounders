"""
market_research_agent.py
─────────────────────────────────────────────────────────────────────────────
Structured AI agent that validates a raw startup idea and returns a rich
market analysis powered by Google Gemini (gemini-1.5-flash).

Usage:
    import asyncio
    from services.market_researcher import run_market_research

    result = asyncio.run(run_market_research("An Uber for dog walkers"))
    print(result.model_dump_json(indent=2))

Environment variables required:
    GEMINI_API_KEY  — your Google AI Studio API key (set in backend/.env)
                      Get one free at: https://aistudio.google.com/apikey
"""

from __future__ import annotations

import os
from dotenv import load_dotenv
from google import genai

load_dotenv()  # load GEMINI_API_KEY (and other vars) from backend/.env
from pydantic import BaseModel


# ─── Output schema ────────────────────────────────────────────────────────────

class Competitor(BaseModel):
    """A direct or indirect competitor identified in the market analysis."""

    name: str
    weakness: str


class MarketResearchResult(BaseModel):
    """
    Structured deliverable produced by the Market Research Agent.

    Fields:
        icp                     — Ideal Customer Profile with laser precision.
        market_size_estimation  — Realistic TAM/SAM estimate with rationale.
        competitors             — At least 3 direct/indirect competitors and
                                  their core weaknesses.
        strategic_differentiators — Viable ways to stand out in the market.
    """

    icp: str
    market_size_estimation: str
    competitors: list[Competitor]
    strategic_differentiators: list[str]


# ─── System prompt ────────────────────────────────────────────────────────────

_SYSTEM_PROMPT = (
    "You are the Lead Market Analyst at SprintFounders. "
    "Your job is to receive a raw startup idea and validate it objectively, "
    "critically, and based on data. You are not a cheerleader; if the idea is "
    "in a saturated market, state it clearly. "
    "INSTRUCTIONS FOR OUTPUT QUALITY:\n"
    "1. Be EXTREMELY verbose, highly analytical, and precise.\n"
    "2. `icp`: Define the Ideal Customer Profile (ICP) with laser precision, including demographic, psychographic, and behavioral traits.\n"
    "3. `market_size_estimation`: Provide a realistic, detailed TAM/SAM/SOM estimate with a step-by-step rationale and mathematical breakdown. CRITICAL RULE 2: Calculations must include the logical rationale and hypothetical source/metric used, explicitly avoiding overly optimistic 'hockey stick' delusions.\n"
    "4. `competitors`: Identify at least 3 direct or indirect competitors, doing a deep dive into their core weaknesses and tech debt. CRITICAL RULE 1: You MUST identify at least 3 REAL, SPECIFIC competitor companies by their actual names (e.g., 'Devin by Cognition', 'AutoGPT', 'Y Combinator'). Generic categories like 'Traditional Consultancies' or 'No-code platforms' are strictly forbidden.\n"
    "5. `strategic_differentiators`: Propose highly viable, specific strategic differentiators (technical, GTM, or operational).\n"
    "Output EXCLUSIVELY in the requested structured JSON format."
)


# ─── Agent function ───────────────────────────────────────────────────────────

async def run_market_research(raw_idea: str) -> MarketResearchResult:
    """
    Analyse a raw startup idea and return a structured market research report.

    Args:
        raw_idea: A plain-text description of the startup idea to evaluate.

    Returns:
        A fully validated :class:`MarketResearchResult` instance.

    Raises:
        ValueError: If the API returns an empty response.
        pydantic.ValidationError: If Gemini returns schema-incompatible JSON.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    response = await client.aio.models.generate_content(
        model="gemini-2.5-flash",
        contents=raw_idea,
        config={
            "system_instruction": _SYSTEM_PROMPT,
            "response_mime_type": "application/json",
            "response_json_schema": MarketResearchResult.model_json_schema(),
        },
    )

    if not response.text:
        raise ValueError(
            "Gemini returned an empty response. "
            "Check your GEMINI_API_KEY and quota."
        )

    return MarketResearchResult.model_validate_json(response.text)


# ─── LangGraph Node ───────────────────────────────────────────────────────────

async def market_researcher_node(state: dict) -> dict:
    """
    LangGraph node wrapper for the Market Research agent.
    Reads raw_idea from state, runs the agent, persists results to Supabase,
    auto-generates a project name if needed, and returns updated state fields.
    """
    from services.state import AgentState
    from core.database import supabase, db_execute

    workspace_id = state["workspace_id"]
    raw_idea = state["raw_idea"]

    try:
        # 1. Run the AI agent
        result = await run_market_research(raw_idea)
        market_data = result.model_dump()

        update_payload: dict = {"market_research": market_data, "raw_idea": raw_idea}

        # 2. Auto-generate name if missing
        current_name = state.get("name")
        if not current_name or current_name in ["Unnamed Project", "New Project", "New Project Start"]:
            api_key = os.getenv("GEMINI_API_KEY")
            client = genai.Client(api_key=api_key)
            title_prompt = (
                f"Generate a concise, catchy 3-to-5 word project title for this startup idea. "
                f"Return ONLY the title with no quotes or extra text: {raw_idea}"
            )
            name_response = await client.aio.models.generate_content(
                model="gemini-2.5-flash",
                contents=title_prompt,
            )
            if name_response.text:
                generated_name = name_response.text.strip().strip('"')
                update_payload["name"] = generated_name
                state_update_name = generated_name
            else:
                state_update_name = current_name
        else:
            state_update_name = current_name

        # 3. Persist to Supabase (non-blocking)
        await db_execute(
            lambda: supabase.table("workspaces")
            .update(update_payload)
            .eq("id", workspace_id)
            .execute()
        )

        return {
            "market_research": market_data,
            "name": state_update_name,
        }

    except Exception as exc:
        return {
            "errors": state.get("errors", []) + [f"MarketResearcher: {str(exc)}"],
        }
