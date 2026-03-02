"""
workspaces.py — POST /api/v1/workspaces
─────────────────────────────────────────────────────────────────────────────
Lightweight endpoint for instantly generating an empty workspace in Supabase.
Bypasses the Gemini Market Research Agent to provide immediate UI routing.
"""
from fastapi import APIRouter, HTTPException, Path
from pydantic import BaseModel
from typing import Dict, Any, Optional

from core.database import supabase
from services.market_research_agent import run_market_research, MarketResearchResult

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

class WorkspaceUpdateResearchRequest(BaseModel):
    raw_idea: str

class WorkspaceResponse(BaseModel):
    id: str
    created_at: str
    raw_idea: str
    market_research: Dict[str, Any]

@router.get(
    "/{workspace_id}",
    response_model=WorkspaceResponse,
    summary="Get workspace details by ID",
)
async def get_workspace(workspace_id: str = Path(...)) -> WorkspaceResponse:
    try:
        db_response = (
            supabase
            .table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        
        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found")
            
        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc

@router.put(
    "/{workspace_id}/research",
    response_model=WorkspaceResponse,
    summary="Run AI market research and update the workspace",
)
async def update_workspace_research(
    body: WorkspaceUpdateResearchRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    if not body.raw_idea.strip():
        raise HTTPException(status_code=422, detail="raw_idea cannot be empty.")
        
    try:
        # 1. Run the AI agent
        result: MarketResearchResult = await run_market_research(body.raw_idea)
        
        # 2. Update Supabase
        db_response = (
            supabase
            .table("workspaces")
            .update({
                "raw_idea": body.raw_idea,
                "market_research": result.model_dump(),
            })
            .eq("id", workspace_id)
            .execute()
        )
        
        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found")
            
        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc

@router.delete(
    "/{workspace_id}",
    summary="Delete a workspace by ID",
)
async def delete_workspace(workspace_id: str = Path(...)) -> Dict[str, str]:
    try:
        db_response = (
            supabase
            .table("workspaces")
            .delete()
            .eq("id", workspace_id)
            .execute()
        )
        
        # db_response.data contains the deleted rows if successful
        if not db_response.data:
             raise HTTPException(status_code=404, detail="Workspace not found or already deleted")

        return {"message": "Workspace successfully deleted"}
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc
