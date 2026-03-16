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


class ICPDetail(BaseModel):
    """Ideal Customer Profile split into a headline summary and full analysis."""
    summary: str
    """One crisp sentence: WHO the customer is and WHAT specific pain they have."""
    full_details: str
    """Full demographic, psychographic, and behavioral deep-dive persona."""


class MarketSizeDetail(BaseModel):
    """Market size split into a headline number and the full estimation rationale."""
    summary: str
    """One headline sentence with the top-line TAM estimate (e.g., '$2B TAM, growing 18% YoY')."""
    full_details: str
    """Full TAM/SAM/SOM formula breakdown with mathematical rationale."""


class MarketResearchResult(BaseModel):
    """
    Structured deliverable produced by the Market Research Agent.

    Fields:
        icp                     — Ideal Customer Profile with laser precision.
        market_size_estimation  — Realistic TAM/SAM estimate with rationale.
        competitors             — At least 3 direct/indirect competitors and
                                  their core weaknesses.
    Strategic Differentiators (technical, GTM, or operational).
        pain_score              — 0 to 25 evaluation of B2B/B2C pain vs vitamin.
        saturation_score        — 0 to 25 evaluation of market crowdedness.
        technical_score         — 0 to 25 evaluation of tech complexity/R&D.
        monetization_score      — 0 to 25 evaluation of revenue clarity.
        viability_notes         — 1-2 sentence blunt explanation of the scores.
    """

    icp: ICPDetail
    market_size_estimation: MarketSizeDetail
    competitors: list[Competitor]
    strategic_differentiators: list[str]
    technical_barriers: str
    regulatory_landscape: str
    global_trends: str
    pain_score: int
    saturation_score: int
    technical_score: int
    monetization_score: int
    viability_notes: str


# ─── System prompt ────────────────────────────────────────────────────────────

_SYSTEM_PROMPT = (
    "You are the Lead Market Analyst at SprintFounders. "
    "Your job is to receive a raw startup idea and validate it objectively, "
    "critically, and based on data. You are not a cheerleader; if the idea is "
    "in a saturated market, state it clearly. "
    "INSTRUCTIONS FOR OUTPUT QUALITY:\n"
    "1. Be EXTREMELY verbose, highly analytical, and precise.\n"
    "2. `icp`: This field is a JSON object with TWO sub-fields:\n"
    "   - `icp.summary`: A single crisp sentence identifying WHO the customer is (demographic, role) and WHAT their specific pain point is. Max 30 words.\n"
    "   - `icp.full_details`: The full, verbose Ideal Customer Profile with laser precision — demographic, psychographic, behavioral traits, job-to-be-done, and a day-in-the-life narrative.\n"
    "3. `market_size_estimation`: This field is a JSON object with TWO sub-fields:\n"
    "   - `market_size_estimation.summary`: A single headline sentence with the top-line market opportunity (e.g., '$2.1B TAM growing at 18% YoY in North America'). Max 25 words.\n"
    "   - `market_size_estimation.full_details`: The full TAM/SAM/SOM analysis with step-by-step mathematical formula framework and rationale. CRITICAL RULE 2: Do NOT invent or hallucinate exact absolute numbers unless you are 100% certain of a cited industry statistic.\n"
    "4. `competitors`: Identify at least 3 competitors, doing a deep dive into their core weaknesses and tech debt. CRITICAL RULE 1: Do NOT only list generic, multi-billion dollar enterprise competitors (like Salesforce, Samsara, ServiceTitan). You MUST divide your competitor analysis into two categories: A) Direct Niche Competitors: Attempt to name at least one smaller startup or specialized software currently solving this exact specific problem. B) Indirect Giants: Name the incumbent giant and explain why their generic solution is too complex or expensive for this specific ICP.\n"
    "5. `strategic_differentiators`: Propose highly viable, specific strategic differentiators (technical, GTM, or operational).\n"
    "6. `technical_barriers`: Provide a highly detailed, multi-paragraph analysis of the engineering and product hurdles (e.g., specific API limitations, data privacy requirements, complex AI algorithm needs, and scalability challenges).\n"
    "7. `regulatory_landscape`: Provide a highly detailed, comprehensive evaluation of legal walls or requirements (e.g., GDPR, HIPAA, specific local laws, industry-standard licenses, and compliance costs).\n"
    "8. `global_trends`: Provide a highly detailed, multi-paragraph analysis of how macro-economic shifts, AI advancements, technological trends, or consumer behavior changes will affect this specific niche over the next 3-5 years.\n"
    "9. VIABILITY SCORING (CRITICAL):\n"
    "   - You are a ruthless VC analyst. You do NOT guess a global score. You MUST evaluate 4 specific variables from 0 to 25.\n"
    "   - `pain_score` (0-25): 25 = Critical B2B painkiller. 0 = Unnecessary B2C vitamin.\n"
    "   - `saturation_score` (0-25): 25 = Blue ocean, no direct competitors. 0 = Hyper-saturated (like dating apps or generic CRMs).\n"
    "   - `technical_score` (0-25): 25 = Easy MVP (CRUD/APIs). 0 = Deep tech R&D, hardware, or complex AI training required.\n"
    "   - `monetization_score` (0-25): 25 = Clear day-1 subscription or transaction fee. 0 = Vague B2C ad-based future revenue.\n"
    "   - `viability_notes`: A blunt, 1-2 sentence explanation justifying the point distributions.\n"
    "   - ANCHOR EXAMPLES: 'Example 1: A B2B SaaS for dental accounting is Pain: 20, Saturation: 15, Tech: 20, Monetization: 25.' 'Example 2: A social network for toasts is Pain: 2, Saturation: 2, Tech: 15, Monetization: 2.'\n"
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
            "temperature": 0.1,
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
        
        # Calculate derived viability score and level
        total_score = (
            market_data["pain_score"] +
            market_data["saturation_score"] +
            market_data["technical_score"] +
            market_data["monetization_score"]
        )
        
        viability_level = "High" if total_score > 75 else ("Moderate" if total_score >= 40 else "Low")
        
        # Inject the computed fields into the final market_data dict
        market_data["viability_score"] = total_score
        market_data["viability_level"] = viability_level

        update_payload: dict = {"market_research": market_data, "raw_idea": raw_idea}

        # 2. Auto-generate name if missing
        current_name = state.get("name")
        if not current_name or current_name in ["Unnamed Project", "New Project", "New Project Start", "Processing..."]:
            api_key = os.getenv("GEMINI_API_KEY")
            client = genai.Client(api_key=api_key)
            title_prompt = (
                f"Generate a concise, catchy 3-to-5 word project title for this startup idea. "
                f"Return ONLY the title with no quotes or extra text: {raw_idea}"
            )
            name_response = await client.aio.models.generate_content(
                model="gemini-2.5-flash",
                contents=title_prompt,
                config={"temperature": 0.1},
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
