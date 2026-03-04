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
from services.market_researcher import run_market_research, MarketResearchResult
from services.product_architect import run_product_architect, ProductArchitectureResult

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
    name: Optional[str] = None
    raw_idea: str
    market_research: Dict[str, Any]
    product_architecture: Optional[Dict[str, Any]] = None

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
        # 0. Fetch existing workspace to check name
        db_fetch = supabase.table("workspaces").select("name").eq("id", workspace_id).execute()
        current_name = db_fetch.data[0].get("name") if db_fetch.data else None

        # 1. Run the AI agent
        result: MarketResearchResult = await run_market_research(body.raw_idea)
        
        # 2. Update Supabase
        update_data = {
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

        db_response = (
            supabase
            .table("workspaces")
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

class WorkspaceUpdateRequest(BaseModel):
    name: Optional[str] = None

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

        db_response = (
            supabase
            .table("workspaces")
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
        db_response = (
            supabase
            .table("workspaces")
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
        update_response = (
            supabase
            .table("workspaces")
            .update({
                "product_architecture": result.model_dump(),
            })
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
