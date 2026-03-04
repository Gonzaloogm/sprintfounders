"""
workspaces.py — API endpoints for workspace management
─────────────────────────────────────────────────────────────────────────────
CRUD operations + AI agent triggers for the workspaces table.
All Supabase calls are wrapped in db_execute() to avoid blocking the event loop.
"""
from fastapi import APIRouter, HTTPException, Path
from pydantic import BaseModel
from typing import Dict, Any, Optional

from core.database import supabase, db_execute
from services.market_researcher import run_market_research, MarketResearchResult
from services.product_architect import run_product_architect, ProductArchitectureResult
from services.orchestrator import run_sprint_graph

router = APIRouter()


# ─── Pydantic Models ─────────────────────────────────────────────────────────

class WorkspaceCreateResponse(BaseModel):
    id: str
    created_at: str

class WorkspaceUpdateResearchRequest(BaseModel):
    raw_idea: str

class WorkspaceUpdateRequest(BaseModel):
    name: Optional[str] = None

class SprintRunRequest(BaseModel):
    raw_idea: str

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


# ─── PUT /{id}/research — Run Market Researcher (legacy, backward compat) ────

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
        # 0. Fetch existing workspace to check name
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("name")
            .eq("id", workspace_id)
            .execute()
        )
        current_name = db_fetch.data[0].get("name") if db_fetch.data else None

        # 1. Run the AI agent
        result: MarketResearchResult = await run_market_research(body.raw_idea)

        # 2. Build update payload
        update_data: dict = {
            "raw_idea": body.raw_idea,
            "market_research": result.model_dump(),
        }

        # 3. Auto-generate name if empty or default
        if not current_name or current_name in ["Unnamed Project", "New Project", "New Project Start"]:
            from google import genai
            import os
            api_key = os.getenv("GEMINI_API_KEY")
            client = genai.Client(api_key=api_key)
            title_prompt = f"Generate a concise, catchy 3-to-5 word project title for this startup idea. Return ONLY the title with no quotes or extra text: {body.raw_idea}"
            name_response = await client.aio.models.generate_content(
                model="gemini-2.5-flash",
                contents=title_prompt
            )
            if name_response.text:
                update_data["name"] = name_response.text.strip().strip('"')

        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .update(update_data)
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


# ─── PUT /{id}/architect — Run Product Architect (legacy, backward compat) ───

@router.put(
    "/{workspace_id}/architect",
    response_model=WorkspaceResponse,
    summary="Run AI product architect and update the workspace",
)
async def update_workspace_architect(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    try:
        # 1. Fetch workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_response.data[0]
        raw_idea = workspace.get("raw_idea", "")
        market_research = workspace.get("market_research", {})

        if not raw_idea or not market_research:
            raise HTTPException(status_code=400, detail="Workspace missing idea or market research")

        # 2. Run the AI agent
        result = await run_product_architect(
            raw_idea=raw_idea,
            market_research=market_research
        )

        # 3. Update Supabase
        update_response = await db_execute(
            lambda: supabase.table("workspaces")
            .update({"product_architecture": result.model_dump()})
            .eq("id", workspace_id)
            .execute()
        )

        if not update_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found during update")

        return WorkspaceResponse(**update_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── POST /{id}/run_sprint — Unified LangGraph Orchestration ─────────────────

@router.post(
    "/{workspace_id}/run_sprint",
    response_model=WorkspaceResponse,
    summary="Run the full sprint pipeline (Market Research → Product Architecture) via LangGraph",
)
async def run_sprint(
    body: SprintRunRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    Triggers the compiled LangGraph StateGraph which sequentially runs:
      1. Market Researcher node (generates research + auto-names project)
      2. Product Architect node (generates MVP scope, tech stack, roadmap)

    Each node persists its results to Supabase before passing control.
    Returns the fully populated workspace once the graph reaches END.
    """
    if not body.raw_idea.strip():
        raise HTTPException(status_code=422, detail="raw_idea cannot be empty.")

    try:
        # Fetch current workspace name for the graph's initial state
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("name")
            .eq("id", workspace_id)
            .execute()
        )
        current_name = db_fetch.data[0].get("name") if db_fetch.data else None

        # Run the full LangGraph pipeline
        final_state = await run_sprint_graph(
            workspace_id=workspace_id,
            raw_idea=body.raw_idea,
            current_name=current_name,
        )

        # Check for errors accumulated in the graph
        if final_state.get("errors"):
            raise HTTPException(
                status_code=500,
                detail=f"Sprint pipeline errors: {'; '.join(final_state['errors'])}"
            )

        # Fetch the final workspace state from DB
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
