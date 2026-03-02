"""
workspaces.py — POST /api/v1/workspaces
─────────────────────────────────────────────────────────────────────────────
Lightweight endpoint for instantly generating an empty workspace in Supabase.
Bypasses the Gemini Market Research Agent to provide immediate UI routing.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any

from core.database import supabase

router = APIRouter()

class WorkspaceCreateResponse(BaseModel):
    id: str
    created_at: str

@router.post(
    "",
    response_model=WorkspaceCreateResponse,
    summary="Instantly create an empty workspace and persist to Supabase",
)
async def create_workspace() -> WorkspaceCreateResponse:
    """
    Creates a new empty workspace in Supabase without firing the AI agent.
    Returns the generated workspace UUID for immediate frontend redirection.
    """
    try:
        # 1. Persist to Supabase — insert an empty project row
        db_response = (
            supabase
            .table("workspaces")
            .insert({
                "raw_idea": "New Project",
                "market_research": {},
            })
            .execute()
        )

        row = db_response.data[0]

        # 2. Return the UUID string to the frontend
        return WorkspaceCreateResponse(
            id=row["id"],
            created_at=row["created_at"],
        )

    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
