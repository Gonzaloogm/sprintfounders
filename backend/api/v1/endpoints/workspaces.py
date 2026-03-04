"""
workspaces.py — API endpoints for workspace management
─────────────────────────────────────────────────────────────────────────────
CRUD operations + decoupled LangGraph node triggers for HITL orchestration.
All Supabase calls are wrapped in db_execute() to avoid blocking the event loop.
"""
from fastapi import APIRouter, HTTPException, Path
from pydantic import BaseModel
from typing import Dict, Any, Optional

from core.database import supabase, db_execute
from services.market_researcher import run_market_research, MarketResearchResult
from services.product_architect import run_product_architect, ProductArchitectureResult
from services.market_researcher import market_researcher_node
from services.product_architect import product_architect_node
from services.orchestrator import run_sprint_graph

router = APIRouter()


# ─── Pydantic Models ─────────────────────────────────────────────────────────

class WorkspaceCreateResponse(BaseModel):
    id: str
    created_at: str

class RawIdeaRequest(BaseModel):
    raw_idea: str

class WorkspaceUpdateRequest(BaseModel):
    name: Optional[str] = None

class WorkspaceResponse(BaseModel):
    id: str
    created_at: str
    name: Optional[str] = None
    raw_idea: str
    market_research: Dict[str, Any]
    product_architecture: Optional[Dict[str, Any]] = None


# ─── POST / — Create empty workspace ─────────────────────────────────────────

@router.post(
    "",
    response_model=WorkspaceCreateResponse,
    summary="Instantly create an empty workspace and persist to Supabase",
)
async def create_workspace() -> WorkspaceCreateResponse:
    try:
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .insert({"raw_idea": "New Project", "market_research": {}})
            .execute()
        )
        row = db_response.data[0]
        return WorkspaceCreateResponse(id=row["id"], created_at=row["created_at"])
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── GET /{id} — Fetch workspace ─────────────────────────────────────────────

@router.get(
    "/{workspace_id}",
    response_model=WorkspaceResponse,
    summary="Get workspace details by ID",
)
async def get_workspace(workspace_id: str = Path(...)) -> WorkspaceResponse:
    try:
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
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


# ─── POST /{id}/research — Run ONLY Market Researcher (HITL Phase 1) ─────────

@router.post(
    "/{workspace_id}/research",
    response_model=WorkspaceResponse,
    summary="Run the Market Researcher LangGraph node and return viability data",
)
async def run_research(
    body: RawIdeaRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    HITL Phase 1: Runs the Market Researcher node only.
    Returns the workspace with viability_score/level/notes for the user
    to review before deciding whether to proceed to Product Architecture.
    """
    if not body.raw_idea.strip():
        raise HTTPException(status_code=422, detail="raw_idea cannot be empty.")

    try:
        # IMMEDIATELY Persist the incoming state so the frontend doesn't F5 into a blank project
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "raw_idea": body.raw_idea,
                "name": "Processing..."
            })
            .eq("id", workspace_id)
            .execute()
        )

        # Fetch current workspace name (which is now "Processing...")
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("name")
            .eq("id", workspace_id)
            .execute()
        )
        current_name = db_fetch.data[0].get("name") if db_fetch.data else "Processing..."

        # Build initial state for the node
        state = {
            "workspace_id": workspace_id,
            "raw_idea": body.raw_idea,
            "name": current_name,
            "market_research": None,
            "product_architecture": None,
            "errors": [],
        }

        # Run only the Market Researcher node
        result = await market_researcher_node(state)

        if result.get("errors"):
            raise HTTPException(
                status_code=500,
                detail=f"Market Research errors: {'; '.join(result['errors'])}"
            )

        # Fetch the updated workspace from DB
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )

        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found after research")

        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── POST /{id}/architect — Run ONLY Product Architect (HITL Phase 2) ────────

@router.post(
    "/{workspace_id}/architect",
    response_model=WorkspaceResponse,
    summary="Run the Product Architect LangGraph node (user-triggered after viability review)",
)
async def run_architect(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    HITL Phase 2: User has reviewed viability and chosen to proceed.
    Reads existing market_research from DB, runs Product Architect node only.
    """
    try:
        # Fetch full workspace (need raw_idea + market_research)
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        raw_idea = workspace.get("raw_idea", "")
        market_research = workspace.get("market_research", {})

        if not raw_idea or not market_research or not market_research.get("icp"):
            raise HTTPException(
                status_code=400,
                detail="Cannot run architect: workspace is missing raw_idea or market_research."
            )

        # Build state for the node
        state = {
            "workspace_id": workspace_id,
            "raw_idea": raw_idea,
            "name": workspace.get("name"),
            "market_research": market_research,
            "product_architecture": None,
            "errors": [],
        }

        # Run only the Product Architect node
        result = await product_architect_node(state)

        if result.get("errors"):
            raise HTTPException(
                status_code=500,
                detail=f"Product Architect errors: {'; '.join(result['errors'])}"
            )

        # Fetch updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )

        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found after architect")

        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── DELETE /{id} — Delete workspace ─────────────────────────────────────────

@router.delete(
    "/{workspace_id}",
    summary="Delete a workspace by ID",
)
async def delete_workspace(workspace_id: str = Path(...)) -> Dict[str, str]:
    try:
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .delete()
            .eq("id", workspace_id)
            .execute()
        )
        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found or already deleted")
        return {"message": "Workspace successfully deleted"}
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── PATCH /{id} — Partial update (e.g., rename) ─────────────────────────────

@router.patch(
    "/{workspace_id}",
    response_model=WorkspaceResponse,
    summary="Update workspace details (e.g., name)",
)
async def update_workspace(
    body: WorkspaceUpdateRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    try:
        update_payload = body.model_dump(exclude_unset=True)
        if not update_payload:
            raise HTTPException(status_code=400, detail="No valid update fields provided")

        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .update(update_payload)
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


# ─── POST /{id}/run_sprint — Full LangGraph pipeline (backward compat) ───────

@router.post(
    "/{workspace_id}/run_sprint",
    response_model=WorkspaceResponse,
    summary="Run the full sprint pipeline (Market Research → Product Architecture) via LangGraph",
)
async def run_sprint(
    body: RawIdeaRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    Legacy unified endpoint. Runs the full graph without HITL pause.
    Prefer POST /research + POST /architect for the HITL flow.
    """
    if not body.raw_idea.strip():
        raise HTTPException(status_code=422, detail="raw_idea cannot be empty.")

    try:
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("name")
            .eq("id", workspace_id)
            .execute()
        )
        current_name = db_fetch.data[0].get("name") if db_fetch.data else None

        final_state = await run_sprint_graph(
            workspace_id=workspace_id,
            raw_idea=body.raw_idea,
            current_name=current_name,
        )

        if final_state.get("errors"):
            raise HTTPException(
                status_code=500,
                detail=f"Sprint pipeline errors: {'; '.join(final_state['errors'])}"
            )

        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )

        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found after sprint")

        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc
