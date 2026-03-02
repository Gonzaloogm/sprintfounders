"""
research.py — POST /api/v1/research
─────────────────────────────────────────────────────────────────────────────
Receives a raw startup idea, runs the Gemini Market Research Agent, persists
the result in Supabase, and returns the workspace id alongside the analysis.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.market_research_agent import (
    MarketResearchResult,
    run_market_research,
)
from core.database import supabase

router = APIRouter()


class ResearchRequest(BaseModel):
    raw_idea: str


class WorkspaceResponse(BaseModel):
    """Combined response that includes the Supabase row metadata and the AI result."""
    workspace_id: str
    created_at: str
    result: MarketResearchResult


@router.post(
    "",
    response_model=WorkspaceResponse,
    summary="Run AI market research on a startup idea and persist the result",
)
async def research(body: ResearchRequest) -> WorkspaceResponse:
    """
    Analyse a raw startup idea with the Gemini Market Research Agent,
    persist the result in the `workspaces` Supabase table, and return the
    generated workspace id together with the structured analysis.
    """
    if not body.raw_idea.strip():
        raise HTTPException(status_code=422, detail="raw_idea cannot be empty.")

    try:
        # 1. Run the AI agent
        result: MarketResearchResult = await run_market_research(body.raw_idea)

        # 2. Persist to Supabase — insert a new row into `workspaces`
        db_response = (
            supabase
            .table("workspaces")
            .insert({
                "raw_idea": body.raw_idea,
                "market_research": result.model_dump(),
            })
            .execute()
        )

        row = db_response.data[0]

        # 3. Return workspace metadata + AI result
        return WorkspaceResponse(
            workspace_id=row["id"],
            created_at=row["created_at"],
            result=result,
        )

    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
