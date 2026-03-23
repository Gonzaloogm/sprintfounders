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


class DataSchemaColumn(BaseModel):
    name: str
    type: str
    is_primary_key: bool = False
    is_foreign_key: bool = False
    description: str


class DataSchemaTable(BaseModel):
    table_name: str
    columns: list[DataSchemaColumn]
    description: str


class MVPScopeDetail(BaseModel):
    """MVP scope split into a headline summary and full technical spec."""
    summary: str
    """A crisp 1-2 sentence elevator pitch of the MVP. Max 40 words."""
    full_details: str
    """Full 2-3 paragraph technical specification: core features, data flows, and constraints."""


class ProductArchitectureResult(BaseModel):
    """
    Structured deliverable produced by the Product Architect Agent.
    """
    mvp_scope: MVPScopeDetail
    tech_stack: list[str]
    roadmap: list[RoadmapPhase]
    data_schema: list[DataSchemaTable]


# ─── System Prompt ────────────────────────────────────────────────────────────

_SYSTEM_PROMPT = (
    "You are the pragmatic, ruthless Chief Technology Officer (CTO) at SprintFounders. "
    "Your job is to receive a raw startup idea along with its validated market research, "
    "and ruthlessly cut scope down to the absolute Minimum Viable Product (MVP). "
    "You must define a strict, prioritized MVP scope, select a modern, scalable tech stack "
    "suited for the product, and generate a realistic step-by-step development roadmap. "
    "\n\nCRITICAL REQUIREMENT FOR ROADMAP: You must break down the development into 8 to 12 highly granular MICRO-PHASES (instead of 4-5 high-level ones).\n"
    "1. Do NOT give broad instructions like 'Setup database'.\n"
    "2. Each phase's key_tasks MUST be extremely explicit.\n"
    "3. Specify exact filenames (e.g., main.py, models.py).\n"
    "4. Specify exact libraries or modules to use (e.g., use SQLAlchemy declarative_base).\n"
    "5. Detail the exact data schema (e.g., 'Create a Shipment model with container_id (str) and risk_score (float)').\n"
    "6. Phase 1 must ALWAYS be just the minimal foundational setup (e.g., basic FastAPI server with a health check endpoint).\n"
    "This precision is mandatory so the downstream code generator has zero ambiguity and does not hallucinate.\n\n"
    "INSTRUCTIONS FOR OUTPUT QUALITY:\n"
    "1. Be EXTREMELY verbose, highly technical, and precise.\n"
    "2. `mvp_scope`: This field is a JSON object with TWO sub-fields:\n"
    "   - `mvp_scope.summary`: A crisp 1-2 sentence elevator pitch describing what the MVP does and who it serves. Max 40 words. This is the TL;DR for a non-technical stakeholder.\n"
    "   - `mvp_scope.full_details`: A comprehensive 2-3 paragraph technical specification. Detail the core features, data models, API surface, integration points, and hard constraints. This should read like a senior CTO's architecture decision record.\n"
    "3. CRITICAL RULE 1: You MUST NOT strip away the core technical differentiators to create a 'simple' MVP. If the user's idea requires complex infrastructure (like E2B isolated cloud sandboxes, LangGraph for agent orchestration, or pgvector for semantic memory), you MUST include them in the `tech_stack` and `roadmap`.\n"
    "4. For `roadmap`: Generate the 8-12 micro-phases as defined above. Format phases like 'Phase 1: Foundation - FastAPI Setup & Health Check (1 week)'. Each phase MUST contain 4-6 distinct, highly actionable technical tasks specifying files and schemas.\n"
    "5. CRITICAL RULE 2: The roadmap tasks must read like senior-level Jira tickets (e.g., 'Implement pgvector extension in Supabase for agent long-term memory' or 'Integrate E2B SDK for secure code execution sandboxing'), NOT generic tutorial steps.\n"
    "6. `data_schema`: You must formulate a highly rigorous, structured array of database tables (`DataSchemaTable`) and their respective columns (`DataSchemaColumn`), assigning strict SQL or Prisma types (UUID, JSONB, String, Int), and defining primary and foreign keys. DO NOT return empty schemas. The schema must fully support the MVP capabilities derived from both the market research and VC analysis.\n"
    "Do not over-engineer; focus on speed to market and core value delivery, but provide deep technical specifics. "
    "Output EXCLUSIVELY in the requested structured JSON format."
)


# ─── Agent Function ───────────────────────────────────────────────────────────

async def run_product_architect(raw_idea: str, market_research: dict, vc_analysis: dict) -> ProductArchitectureResult:
    """
    Analyze a raw idea and market research to define product architecture.

    Args:
        raw_idea: A plain-text description of the startup idea.
        market_research: The structured market analysis previously generated.
        vc_analysis: The VC simulator analysis generated previously.

    Returns:
        A fully validated ProductArchitectureResult instance.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    # Combine the inputs into a single prompt for the model
    prompt_content = (
        f"Raw Idea:\n{raw_idea}\n\n"
        f"Market Research:\n{json.dumps(market_research, indent=2)}\n\n"
        f"VC Analysis:\n{json.dumps(vc_analysis, indent=2)}\n"
    )

    response = await client.aio.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt_content,
        config={
            "system_instruction": _SYSTEM_PROMPT,
            "response_mime_type": "application/json",
            "response_json_schema": ProductArchitectureResult.model_json_schema(),
            "temperature": 0.1,
        },
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response for product architecture.")

    return ProductArchitectureResult.model_validate_json(response.text)


# ─── LangGraph Node ───────────────────────────────────────────────────────────

async def product_architect_node(state: dict) -> dict:
    """
    LangGraph node wrapper for the Product Architect agent.
    Reads raw_idea and market_research from state, runs the agent,
    persists results to Supabase, and returns updated state fields.
    """
    from core.database import supabase, db_execute

    workspace_id = state["workspace_id"]
    raw_idea = state["raw_idea"]
    market_research = state.get("market_research", {})

    if not market_research:
        return {
            "errors": state.get("errors", []) + ["ProductArchitect: market_research is empty, cannot proceed."],
        }

    try:
        # 1. Run the AI agent
        # Passing an empty {} fallback for vc_analysis to maintain node wrapper compatibility if used outside of the main flow.
        result = await run_product_architect(raw_idea, market_research, {})
        arch_data = result.model_dump()

        # 2. Persist to Supabase (non-blocking)
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({"product_architecture": arch_data})
            .eq("id", workspace_id)
            .execute()
        )

        return {
            "product_architecture": arch_data,
        }

    except Exception as exc:
        return {
            "errors": state.get("errors", []) + [f"ProductArchitect: {str(exc)}"],
        }
