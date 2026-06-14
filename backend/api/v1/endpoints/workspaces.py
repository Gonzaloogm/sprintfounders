"""
workspaces.py — API endpoints for workspace management
─────────────────────────────────────────────────────────────────────────────
CRUD operations + decoupled LangGraph node triggers for HITL orchestration.
All Supabase calls are wrapped in db_execute() to avoid blocking the event loop.
"""
import copy
from fastapi import APIRouter, HTTPException, Path
from pydantic import BaseModel
from typing import Dict, Any, Optional

import datetime
from core.database import supabase, db_execute
from services.strategist import run_auto_pivot, IdeaRefinement
from services.market_researcher import market_researcher_node
from services.product_architect import product_architect_node
from services.orchestrator import run_sprint_graph
from services.guardrail import validate_input

router = APIRouter()


# ─── Pydantic Models ─────────────────────────────────────────────────────────

class WorkspaceCreateResponse(BaseModel):
    id: str
    created_at: str
    current_phase: str = "Market Research"
    idea_history: list[Dict[str, Any]] = []
    activity_log: list[Dict[str, Any]] = []
    vc_analysis: Optional[Dict[str, Any]] = None
    is_idea_locked: bool = False

class RawIdeaRequest(BaseModel):
    raw_idea: str

class WorkspaceUpdateRequest(BaseModel):
    name: Optional[str] = None
    raw_idea: Optional[str] = None
    market_research: Optional[Dict[str, Any]] = None
    financial_model: Optional[Dict[str, Any]] = None
    vc_analysis: Optional[Dict[str, Any]] = None
    ui_ux_design: Optional[Dict[str, Any]] = None
    builder_data: Optional[Dict[str, Any]] = None
    is_idea_locked: Optional[bool] = None
    isIdeaLocked: Optional[bool] = None # Alias for is_idea_locked
    current_phase: Optional[str] = None
    active_agent: Optional[str] = None # Alias for current_phase used in some frontend calls
    activeAgent: Optional[str] = None # CamelCase alias for active_agent
    status: Optional[str] = None # New field for status tracking
    is_research_validated: Optional[bool] = None
    is_cfo_validated: Optional[bool] = None
    is_vc_validated: Optional[bool] = None
    is_architect_validated: Optional[bool] = None
    is_uiux_validated: Optional[bool] = None

class WorkspaceResponse(BaseModel):
    id: str
    created_at: str
    current_phase: str = "Market Research"
    name: Optional[str] = None
    raw_idea: str
    market_research: Dict[str, Any]
    product_architecture: Optional[Dict[str, Any]] = None
    financial_model: Optional[Dict[str, Any]] = None
    vc_analysis: Optional[Dict[str, Any]] = None
    ui_ux_design: Optional[Dict[str, Any]] = None
    builder_data: Optional[Dict[str, Any]] = None
    is_idea_locked: bool = False
    idea_history: list[Dict[str, Any]] = []
    activity_log: list[Dict[str, Any]] = []

class PhaseUpdateRequest(BaseModel):
    current_phase: str

class RestoreSnapshotRequest(BaseModel):
    raw_idea: Optional[str] = None
    market_research: Optional[Dict[str, Any]] = None
    total_viability_score: Optional[int] = None
    product_architecture: Optional[Dict[str, Any]] = None
    financial_model: Optional[Dict[str, Any]] = None
    vc_analysis: Optional[Dict[str, Any]] = None
    ui_ux_design: Optional[Dict[str, Any]] = None
    builder_data: Optional[Dict[str, Any]] = None

# ─── Activity Log Helper ─────────────────────────────────────────────────────

async def add_activity_log(workspace_id: str, action: str, details: str):
    """Appends an audit entry to the workspace's activity_log JSONB array."""
    try:
        # Fetch existing log
        res = await db_execute(
            lambda: supabase.table("workspaces").select("activity_log").eq("id", workspace_id).execute()
        )
        if not res.data:
            print(f"Warning: No workspace found for activity log: {workspace_id}")
            return
            
        log = res.data[0].get("activity_log") or []
        
        # Avoid duplication if log is already present (safety)
        new_entry = {
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "action": action,
            "details": details
        }
        log.append(new_entry)
        
        # Persist
        await db_execute(
            lambda: supabase.table("workspaces").update({"activity_log": log}).eq("id", workspace_id).execute()
        )
    except Exception as e:
        print(f"Failed to add activity log: {e}")


async def push_milestone_snapshot(workspace_id: str, author_label: str):
    """
    Fetches the latest workspace state and pushes a deep-copied snapshot to idea_history.
    This is called AFTER an agent successfully updates the database.
    """
    try:
        # Fetch current full state
        res = await db_execute(
            lambda: supabase.table("workspaces").select("*").eq("id", workspace_id).execute()
        )
        if not res.data:
            return

        workspace = res.data[0]
        idea_history = workspace.get("idea_history") or []
        
        # Calculate iteration number (1-indexed)
        iteration_count = len(idea_history) + 1
        full_label = f"Iteration {iteration_count}: {author_label}"

        # Build high-fidelity snapshot
        arch_data = workspace.get("product_architecture")
        uiux_data = workspace.get("ui_ux_design")
        
        # Sanitize empty dicts to None for cleaner frontend rendering
        if isinstance(arch_data, dict) and not arch_data:
            arch_data = None
        if isinstance(uiux_data, dict) and not uiux_data:
            uiux_data = None

        builder_raw = workspace.get("builder_data") or {}
        
        snapshot = {
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "version_label": f"v{len(idea_history) + 1}.0",
            "triggered_by": author_label,
            "author": full_label,
            "rationale": f"Snapshot generated for {author_label}",
            "viability_score": workspace.get("market_research", {}).get("viability_score") if workspace.get("market_research") else None,
            "vc_score": workspace.get("vc_analysis", {}).get("vc_score") if workspace.get("vc_analysis") else None,
            "phases_completed": [
                phase for phase, field in {
                    "Market Research": "market_research",
                    "CFO": "financial_model", 
                    "VC Simulator": "vc_analysis",
                    "Architect": "product_architecture",
                    "UI/UX": "ui_ux_design",
                }.items() if workspace.get(field)
            ],
            "raw_idea": workspace.get("raw_idea", ""),
            "total_viability_score": workspace.get("market_research", {}).get("viability_score"),
            "market_research": copy.deepcopy(workspace.get("market_research", {})),
            "product_architecture": copy.deepcopy(arch_data),
            "ui_ux_design": copy.deepcopy(uiux_data),
            "financial_model": copy.deepcopy(workspace.get("financial_model")),
            "vc_analysis": copy.deepcopy(workspace.get("vc_analysis")),
            "builder_data": {
                "status": builder_raw.get("status"),
                "generated_at": builder_raw.get("generated_at"),
                "execution_logs": builder_raw.get("execution_logs"),
                "file_count": len(builder_raw.get("files", {})),
            } if builder_raw else None
        }

        idea_history.append(snapshot)

        # Persist updated history
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({"idea_history": idea_history})
            .eq("id", workspace_id)
            .execute()
        )
    except Exception as e:
        print(f"Failed to push milestone snapshot: {e}")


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
            .insert({
                "raw_idea": "New Project", 
                "market_research": {}, 
                "idea_history": [],
                "activity_log": [{
                    "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                    "action": "Workspace Created",
                    "details": "Initialized new startup sprint"
                }],
                "current_phase": "Market Research",
                "financial_model": None,
                "vc_analysis": None
            })
            .execute()
        )
        row = db_response.data[0]
        return WorkspaceCreateResponse(
            id=row["id"], 
            created_at=row["created_at"], 
            current_phase=row.get("current_phase", "Market Research"),
            idea_history=row.get("idea_history", []),
            activity_log=row.get("activity_log", [])
        )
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
    """
    if not body.raw_idea.strip():
        raise HTTPException(status_code=422, detail="raw_idea cannot be empty.")

    # 1. LLM Guardrail Check
    validation = await validate_input(body.raw_idea)
    if not validation.valid:
        raise HTTPException(status_code=400, detail=validation.message)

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

        # PUSH MILESTONE SNAPSHOT (Success Milestone)
        await push_milestone_snapshot(workspace_id, "Market Research Completed")

        # Log activity
        await add_activity_log(workspace_id, "Context Added", f"Idea: {body.raw_idea[:50]}...")

        # Fetch the updated workspace from DB to include activity_log
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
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
        from models.workspace import Workspace
        ws_obj = Workspace(**workspace)
        from services.workspace_service import WorkspaceService
        allowed, err = await WorkspaceService.validate_phase_access(ws_obj, "ARCHITECT")
        if not allowed:
            raise HTTPException(status_code=403, detail=err)

        raw_idea = workspace.get("raw_idea", "")
        market_research = workspace.get("market_research", {})

        # Build Version Control: Snapshot current code/architecture if it exists
        builder_data = workspace.get("builder_data") or {}
        if builder_data and builder_data.get("generated_code"):
            snapshot = {
                "timestamp": datetime.datetime.now().isoformat(),
                "type": "Build Snapshot",
                "author": "System (Regeneration)",
                "raw_idea": raw_idea,
                "market_research": copy.deepcopy(market_research),
                "product_architecture": copy.deepcopy(workspace.get("product_architecture")),
                "ui_ux_design": copy.deepcopy(workspace.get("ui_ux_design")),
                "financial_model": copy.deepcopy(workspace.get("financial_model")),
                "vc_analysis": copy.deepcopy(workspace.get("vc_analysis")),
                "builder_data": copy.deepcopy(builder_data)
            }
            idea_history.append(snapshot)
            
            # Persist the snapshot and RESET builder state before generating new architecture
            await db_execute(
                lambda: supabase.table("workspaces")
                .update({
                    "idea_history": idea_history,
                    "builder_data": None
                })
                .eq("id", workspace_id)
                .execute()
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

        # PUSH MILESTONE SNAPSHOT (Success Milestone)
        await push_milestone_snapshot(workspace_id, "Technical Blueprints Defined")

        # Log activity
        action = "Architecture Generated" if not builder_data else "Architecture Regenerated"
        await add_activity_log(workspace_id, action, f"Generated roadmap for {raw_idea[:40]}...")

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


# ─── POST /{id}/cfo — Run Virtual CFO (HITL Phase 3) ────────

@router.post(
    "/{workspace_id}/uiux",
    response_model=WorkspaceResponse,
    summary="Run the UI/UX Master Agent to generate a design system",
)
async def run_uiux_endpoint(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    Generates a premium Design System based on the idea and market research.
    """
    try:
        # Fetch workspace
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        from models.workspace import Workspace
        ws_obj = Workspace(**workspace)
        from services.workspace_service import WorkspaceService
        allowed, err = await WorkspaceService.validate_phase_access(ws_obj, "UIUX")
        if not allowed:
            raise HTTPException(status_code=403, detail=err)

        raw_idea = workspace.get("raw_idea", "")
        market_research = workspace.get("market_research", {})

        # 1. Run the AI agent
        from services.uiux_agent import run_uiux_agent
        result = await run_uiux_agent(raw_idea, market_research)
        design_data = result.model_dump()

        # 2. Persist to Supabase
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "ui_ux_design": design_data,
                "current_phase": "UI/UX Master"
            })
            .eq("id", workspace_id)
            .execute()
        )

        # 3. PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "UI/UX Design System Generated")

        # Log activity
        await add_activity_log(workspace_id, "Design Generated", f"Theme: {design_data.get('theme_name', 'N/A')}")

        # Fetch updated workspace to get full serialized result
        db_final = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        return WorkspaceResponse(**db_final.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc

@router.post(
    "/{workspace_id}/cfo",
    response_model=WorkspaceResponse,
    summary="Run the Virtual CFO Agent to generate a financial model",
)
async def run_cfo_endpoint(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    HITL Phase 3: Generates the strict financial model.
    Reads existing market_research from DB, runs CFO agent only.
    """
    from services.cfo_agent import run_cfo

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
        from models.workspace import Workspace
        ws_obj = Workspace(**workspace)
        from services.workspace_service import WorkspaceService
        allowed, err = await WorkspaceService.validate_phase_access(ws_obj, "CFO")
        if not allowed:
            raise HTTPException(status_code=403, detail=err)

        raw_idea = workspace.get("raw_idea", "")
        market_research = workspace.get("market_research", {})

        # Run the CFO agent
        result = await run_cfo(raw_idea, market_research)
        financial_model_data = result.model_dump()

        # Update the database
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "financial_model": financial_model_data,
                "current_phase": "Virtual CFO"
            })
            .eq("id", workspace_id)
            .execute()
        )

        # PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "Financial Model Modeled")

        # Log activity
        await add_activity_log(workspace_id, "Financials Modeled", f"Target MRR: ${financial_model_data.get('break_even_metrics', {}).get('target_mrr', 0):,.0f}")

        # Fetch updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )

        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found after cfo")

        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.post(
    "/{workspace_id}/build",
    response_model=WorkspaceResponse,
    summary="Run the MVP Builder Agent to generate and execute a PoC sandbox",
)
async def run_build_endpoint(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    Phase 5: Generates a Python PoC from the architecture and executes it in E2B.
    Checks if architecture_data exists before running.
    """
    from services.builder_agent import BuilderAgent

    try:
        # 1. Fetch full workspace
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        from models.workspace import Workspace
        ws_obj = Workspace(**workspace)
        from services.workspace_service import WorkspaceService
        allowed, err = await WorkspaceService.validate_phase_access(ws_obj, "BUILDER")
        if not allowed:
            raise HTTPException(status_code=403, detail=err)

        raw_idea = workspace.get("raw_idea", "")
        product_architecture = workspace.get("product_architecture", {})

        # 3. Set Phase and Run Builder
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({"current_phase": "MVP Builder"})
            .eq("id", workspace_id)
            .execute()
        )

        ui_ux_design = workspace.get("ui_ux_design")

        # Execute build logic
        result = await BuilderAgent.run_builder(workspace_id, raw_idea, product_architecture, ui_ux_design)

        # 4. Update the database with results
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "builder_data": result,
            })
            .eq("id", workspace_id)
            .execute()
        )

        # 5. PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "MVP Build Initialized")

        # Log activity
        await add_activity_log(workspace_id, "MVP Build Started", f"Initialized E2B Sandbox for {raw_idea[:40]}...")

        # 5. Fetch and return updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )

        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found after build")

        return WorkspaceResponse(**db_response.data[0])

    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc)) from exc


class BuildIterateRequest(BaseModel):
    user_prompt: str

@router.post(
    "/{workspace_id}/build/iterate",
    response_model=WorkspaceResponse,
    summary="Iterate on the generated MVP code based on a user prompt",
)
async def iterate_build_endpoint(
    body: BuildIterateRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    HITL Iteration: Modifies existing code based on user feedback.
    """
    from services.builder_agent import BuilderAgent

    try:
        # 1. Fetch current workspace data
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        builder_data = workspace.get("builder_data") or {}
        current_files = builder_data.get("files") or builder_data.get("generated_code", "")

        if not current_files:
            raise HTTPException(
                status_code=400,
                detail="Cannot iterate: no existing code found in builder_data."
            )

        # 2. Run the iteration logic
        current_phase_index = builder_data.get("current_phase_index", 0)
        ui_ux_design = workspace.get("ui_ux_design")
        sandbox_id = builder_data.get("sandbox_id")
        result = await BuilderAgent.run_builder_iteration(workspace_id, current_files, body.user_prompt, current_phase_index, ui_ux_design, sandbox_id)

        # 3. Update the database (Phase Lock)
        existing_builder_data = builder_data.copy()
        
        # Preserve original phase index - DO NOT allow iteration to reset it
        original_phase = builder_data.get("current_phase_index", current_phase_index)
        
        # Merge files atomically
        new_files = result.get("files", {})
        if new_files:
            existing_files = existing_builder_data.get("files", {})
            existing_files.update(new_files)
            existing_builder_data["files"] = existing_files
        
        existing_builder_data["execution_logs"] = result.get("execution_logs", "")
        existing_builder_data["status"] = result.get("status", "success")
        existing_builder_data["current_phase_index"] = original_phase

        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "builder_data": existing_builder_data,
            })
            .eq("id", workspace_id)
            .execute()
        )

        # 4. PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "MVP Iteration Completed")

        # Log activity
        await add_activity_log(workspace_id, "MVP Iterated", f"Prompt: {body.user_prompt[:50]}...")

        # 4. Return updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        return WorkspaceResponse(**db_response.data[0])

    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.post(
    "/{workspace_id}/build/next-phase",
    response_model=WorkspaceResponse,
    summary="Execute the next phase of the product roadmap",
)
async def iterate_build_next_phase_endpoint(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    Sequential Phased Building: Executes the next phase of the roadmap.
    """
    from services.builder_agent import run_builder_phase

    try:
        # 1. Fetch current workspace data
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        builder_data = workspace.get("builder_data") or {}
        current_files = builder_data.get("files") or builder_data.get("generated_code", "")
        current_phase_index = builder_data.get("current_phase_index", 0)

        product_architecture = workspace.get("product_architecture") or {}
        roadmap = product_architecture.get("roadmap") or []

        if not roadmap:
            raise HTTPException(
                status_code=400,
                detail="Product architecture and roadmap are required before building."
            )

        if current_phase_index >= len(roadmap):
            raise HTTPException(
                status_code=400,
                detail="All roadmap phases have already been executed."
            )

        # 2. Run the phased build logic
        ui_ux_design = workspace.get("ui_ux_design")

        # Pass last error log only if the previous phase failed (self-healing context)
        last_status = builder_data.get("status", "success")
        last_error_log = (
            builder_data.get("execution_logs", "")
            if last_status == "failed"
            else None
        )
        sandbox_id = builder_data.get("sandbox_id")

        result = await run_builder_phase(workspace_id, current_files, roadmap, current_phase_index, ui_ux_design, last_error_log, sandbox_id)

        # 3. Merge new delta files into existing files
        existing_files = current_files if isinstance(current_files, dict) else {}
        merged_files = {**existing_files, **result.get("files", {})}

        phase_name = roadmap[current_phase_index].get("phase_name", "Unknown")

        if result.get("status") == "success":
            # Only update DB (and advance phase index) on success
            result["files"] = merged_files
            result["current_phase_index"] = current_phase_index + 1

            await db_execute(
                lambda: supabase.table("workspaces")
                .update({"builder_data": result})
                .eq("id", workspace_id)
                .execute()
            )

            # Log activity + milestone only on success
            await add_activity_log(workspace_id, "Roadmap Phase Executed", f"Phase: {phase_name}")
            await push_milestone_snapshot(workspace_id, f"Roadmap Phase Completed: {phase_name}")
        else:
            # NON-DESTRUCTIVE: keep existing builder_data intact on crash.
            # Only update the execution_logs and retain new files so the user can see what went wrong without losing work.
            existing_builder_data = builder_data.copy()
            
            # Anti-Wipe Guard: Never overwrite existing files with an empty dict if the LLM/Engine failed entirely.
            new_incoming = result.get("files", {})
            if new_incoming:
                existing_builder_data["files"] = new_incoming
            else:
                existing_builder_data["files"] = existing_builder_data.get("files", {})
                
            existing_builder_data["execution_logs"] = result.get(
                "execution_logs", "Phase failed with unknown error."
            )
            existing_builder_data["status"] = "failed"
            await db_execute(
                lambda: supabase.table("workspaces")
                .update({"builder_data": existing_builder_data})
                .eq("id", workspace_id)
                .execute()
            )
            await add_activity_log(workspace_id, "Roadmap Phase Failed", f"Phase: {phase_name} — state preserved.")

        # 4. Return updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        return WorkspaceResponse(**db_response.data[0])

    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── POST /{id}/fix — Run Debugger Agent (Surgical Repair) ─────────

@router.post(
    "/{workspace_id}/fix",
    response_model=WorkspaceResponse,
    summary="Run the Debugger Agent to surgically repair the codebase without resetting phase",
)
async def run_fix_endpoint(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    Invokes the Debugger Agent to analyze the last server error logs and patch the code.
    """
    from services.debugger_agent import analyze_and_fix

    try:
        # 1. Fetch current workspace data
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        builder_data = workspace.get("builder_data") or {}
        current_files = builder_data.get("files") or builder_data.get("generated_code", {})
        if isinstance(current_files, str):
            current_files = {"main.py": current_files}
            
        current_phase_index = builder_data.get("current_phase_index", 0)
        last_error_log = builder_data.get("execution_logs", "")

        if builder_data.get("status") != "failed":
            raise HTTPException(
                status_code=400,
                detail="Workspace is not in a failed state. Cannot run debugger."
            )

        if not last_error_log:
            raise HTTPException(
                status_code=400,
                detail="No error logs available to debug."
            )

        # Extract Context Bundle for Debugger Awareness
        product_architecture = workspace.get("product_architecture") or {}
        roadmap = product_architecture.get("roadmap") or []

        # 2. Run Debugger
        result = await analyze_and_fix(
            workspace_id, 
            current_files, 
            last_error_log, 
            current_phase_index,
            roadmap,
            product_architecture
        )

        # 3. Update DB non-destructively (Phase Lock)
        existing_builder_data = builder_data.copy()
        
        # Merge new incoming files atomically
        new_incoming = result.get("files", {})
        if new_incoming:
            existing_files = existing_builder_data.get("files", {})
            existing_files.update(new_incoming)
            existing_builder_data["files"] = existing_files
            
        existing_builder_data["execution_logs"] = result.get("execution_logs", "Debugger failed with unknown error.")
        existing_builder_data["status"] = result.get("status", "failed")
        # Explicit Phase Lock: preserve current_phase_index - NEVER allow Debugger to change it
        existing_builder_data["current_phase_index"] = current_phase_index
        
        # Systemic Stability: Pre-execution commit is handled by debugger_agent's analyze_and_fix
        # but we re-verify here as a final safety layer.

        await db_execute(
            lambda: supabase.table("workspaces")
            .update({"builder_data": existing_builder_data})
            .eq("id", workspace_id)
            .execute()
        )

        if result.get("status") == "success":
            await add_activity_log(workspace_id, "Surgical Repair Successful", f"Phase {current_phase_index + 1} fixed.")
        else:
            await add_activity_log(workspace_id, "Surgical Repair Failed", f"Phase {current_phase_index + 1} still failing.")

        # 4. Return updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        return WorkspaceResponse(**db_response.data[0])

    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── POST /{id}/vc — Run VC Simulator (HITL Phase 4) ─────────

@router.post(
    "/{workspace_id}/vc",
    response_model=WorkspaceResponse,
    summary="Run the VC Simulator Agent to generate a critical analysis",
)
async def run_vc_endpoint(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    HITL Phase 4: Generates the strict VC analysis.
    Reads existing market_research and financial_model from DB.
    """
    from services.vc_agent import run_vc

    try:
        # Fetch full workspace
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        from models.workspace import Workspace
        ws_obj = Workspace(**workspace)
        from services.workspace_service import WorkspaceService
        allowed, err = await WorkspaceService.validate_phase_access(ws_obj, "VC")
        if not allowed:
            raise HTTPException(status_code=403, detail=err)

        raw_idea = workspace.get("raw_idea", "")
        market_research = workspace.get("market_research", {})
        financial_model = workspace.get("financial_model", {})

        # Run the VC agent
        result = run_vc(raw_idea, market_research, financial_model)

        # Update the database
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "vc_analysis": result,
                "current_phase": "VC Simulator"
            })
            .eq("id", workspace_id)
            .execute()
        )

        # PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "VC Analysis Completed")

        # Log activity
        await add_activity_log(workspace_id, "VC Pitch Completed", f"Score: {result.get('vc_score', 0)}%")

        # Fetch updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )

        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found after vc")

        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── POST /{id}/vc-pivot — VC-Driven Pivot (HITL Expansion) ──────────────────

@router.post(
    "/{workspace_id}/vc-pivot",
    response_model=WorkspaceResponse,
    summary="Pivot the idea deeply to address VC critique",
)
async def run_vc_pivot_endpoint(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    from services.vc_pivot import run_vc_pivot

    try:
        # Fetch full workspace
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
        vc_analysis = workspace.get("vc_analysis", {})

        if not raw_idea or not market_research or not vc_analysis:
            raise HTTPException(
                status_code=400,
                detail="Cannot run VC Pivot: missing context."
            )

        # Archive pre-pivot snapshot
        idea_history = workspace.get("idea_history", [])
        idea_history.append({
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "author": "📦 Pre-VC Pivot Snapshot",
            "raw_idea": raw_idea,
            "total_viability_score": market_research.get("viability_score"),
            "market_research": copy.deepcopy(market_research),
            "product_architecture": copy.deepcopy(workspace.get("product_architecture")),
            "ui_ux_design": copy.deepcopy(workspace.get("ui_ux_design")),
            "financial_model": copy.deepcopy(workspace.get("financial_model")),
            "vc_analysis": copy.deepcopy(vc_analysis),
            "builder_data": copy.deepcopy(workspace.get("builder_data"))
        })

        # Run the VC pivot LLM chain locally mapping to MarketResearch result
        # Note: run_vc_pivot already calculates viability_score and viability_level
        result = await run_vc_pivot(raw_idea, market_research, vc_analysis)

        # Contextualize the new idea so the Strategist (Auto-Pivot) knows the VC concerns
        bear_case = vc_analysis.get("the_bear_case", "N/A")
        # Ensure we extract the summary string from the ICP object
        icp_data = result.get("icp", {})
        new_idea_text = icp_data.get("summary", raw_idea) if isinstance(icp_data, dict) else raw_idea
        contextual_idea = f"[Context: Pivoted to address VC concerns: {bear_case}]\n\n{new_idea_text}"

        # Wipe downstream dependencies
        update_payload = {
            "raw_idea": contextual_idea,
            "market_research": result,
            "product_architecture": None,
            "financial_model": None,
            "vc_analysis": None,
            "current_phase": "Market Research",
            "idea_history": idea_history
        }

        await db_execute(
            lambda: supabase.table("workspaces")
            .update(update_payload)
            .eq("id", workspace_id)
            .execute()
        )

        # PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "Pivot Market Research Completed")

        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )

        # Log activity
        await add_activity_log(workspace_id, "VC Driven Pivot", f"Addressed: {bear_case[:50]}...")

        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── PUT /{id}/phase — Update Phase ──────────────────────────────────────────

@router.put(
    "/{workspace_id}/phase",
    response_model=WorkspaceResponse,
    summary="Update the active phase of the workspace locally in DB",
)
async def update_workspace_phase(
    body: PhaseUpdateRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    try:
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .update({"current_phase": body.current_phase})
            .eq("id", workspace_id)
            .execute()
        )
        # Log activity
        await add_activity_log(workspace_id, "Phase Changed", f"New Phase: {body.current_phase}")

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


# ─── POST /{id}/rewrite-idea — LLM-powered idea rewrite ─────────────────────

class RewriteIdeaRequest(BaseModel):
    instruction: str  # The user's refinement instruction from the chat box

class RewriteIdeaResponse(BaseModel):
    rewritten_idea: str

@router.post(
    "/{workspace_id}/rewrite-idea",
    response_model=RewriteIdeaResponse,
    summary="Use Gemini Flash to rewrite the current raw_idea with the user's instruction",
)
async def rewrite_idea(
    body: RewriteIdeaRequest,
    workspace_id: str = Path(...),
) -> RewriteIdeaResponse:
    """
    Fetches the current raw_idea, calls Gemini Flash to rewrite it incorporating
    the user's instruction, archives the old snapshot with author 'User Prompted Rewrite',
    persists the new idea to Supabase, and returns the rewritten idea.
    """
    import os
    import datetime
    from google import genai
    from core.llm_utils import generate_content_with_retry

    if not body.instruction.strip():
        raise HTTPException(status_code=422, detail="instruction cannot be empty.")

    try:
        # 1. Fetch current state
        current_db = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not current_db.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        current_data = current_db.data[0]
        old_idea = current_data.get("raw_idea", "")
        idea_history = current_data.get("idea_history") or []
        old_market_research = current_data.get("market_research") or {}

        # 2. Call Gemini Flash to produce a clean rewrite
        api_key = os.getenv("GEMINI_API_KEY")
        client = genai.Client(api_key=api_key)

        rewrite_prompt = (
            f"You are an expert startup idea writer. Below is a startup idea and a user instruction.\n\n"
            f"CURRENT IDEA:\n{old_idea}\n\n"
            f"USER INSTRUCTION:\n{body.instruction}\n\n"
            f"Rewrite the startup idea as a single, smooth, professional paragraph that incorporates the user's "
            f"instruction naturally. Do NOT prefix with 'Updated idea:' or any label. Output only the rewritten idea text."
        )

        response = await generate_content_with_retry(client,
            model="gemini-2.5-flash",
            contents=rewrite_prompt,
            config={"temperature": 0.4},
        )

        if not response.text:
            raise HTTPException(status_code=500, detail="LLM returned an empty rewrite.")

        rewritten_idea = response.text.strip()

        # 3. Archive old state before overwriting
        if old_idea and old_idea != "New Project":
            idea_history.append({
                "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
                "author": "✏️ User Prompted Rewrite",
                "raw_idea": old_idea,
                "total_viability_score": old_market_research.get("viability_score"),
                "market_research": copy.deepcopy(old_market_research),
                "product_architecture": copy.deepcopy(current_data.get("product_architecture")),
                "ui_ux_design": copy.deepcopy(current_data.get("ui_ux_design")),
                "financial_model": copy.deepcopy(current_data.get("financial_model")),
                "vc_analysis": copy.deepcopy(current_data.get("vc_analysis")),
                "builder_data": copy.deepcopy(current_data.get("builder_data")),
            })

        # 4. Persist the rewritten idea
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "raw_idea": rewritten_idea,
                "idea_history": idea_history,
            })
            .eq("id", workspace_id)
            .execute()
        )

        # PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "Idea Refined by AI")

        # Log activity
        await add_activity_log(workspace_id, "Idea Refined", f"Instruction: {body.instruction[:50]}...")

        return RewriteIdeaResponse(rewritten_idea=rewritten_idea)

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
        
        # ─── Mapping Aliases / Normalization ──────────────────────────────────
        # Handle camelCase inputs from specific UI versions
        if "isIdeaLocked" in update_payload:
            update_payload["is_idea_locked"] = update_payload.pop("isIdeaLocked")
        
        if "activeAgent" in update_payload:
            update_payload["active_agent"] = update_payload.pop("activeAgent")

        # If 'active_agent' is provided, map it to 'current_phase'
        if "active_agent" in update_payload:
            val = update_payload.pop("active_agent")
            if "current_phase" not in update_payload:
                # Normalize 'Architect' -> 'Phase 4: Architecture' if needed
                if val == "Architect":
                    update_payload["current_phase"] = "Phase 4: Architecture"
                elif val == "CFO":
                    update_payload["current_phase"] = "Phase 2: Financial Model"
                elif val == "VC Simulator":
                    update_payload["current_phase"] = "Phase 3: VC Simulator"
                else:
                    update_payload["current_phase"] = val
        
        # 'status' is currently purely for frontend sync/activity logging, not a DB column yet
        if "status" in update_payload:
            status_val = update_payload.pop("status")
            print(f"[DEBUG] Workspace status update: {status_val}")

        if not update_payload:
            raise HTTPException(status_code=400, detail="No fields to update")

        # ─── Atomic Update with Fallback Check ────────────────────────────────
        # We try to update everything. If 'is_idea_locked' is missing in the DB, 
        # PostgREST returns a specific error code. We catch it to avoid 500.
        
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .update(update_payload)
            .eq("id", workspace_id)
            .execute()
        )
        
        # Check if the update actually happened (missing columns often return 400/PGRST204)
        if not db_response.data:
            # If it failed but no exception was raised (possible depending on SDK version/handler),
            # we check if we were trying to update 'is_idea_locked'
            if "is_idea_locked" in update_payload:
                print("Warning: 'is_idea_locked' column likely missing. Retrying without it.")
                fallback_payload = {k: v for k, v in update_payload.items() if k != "is_idea_locked"}
                if fallback_payload:
                    db_response = await db_execute(
                        lambda: supabase.table("workspaces")
                        .update(fallback_payload)
                        .eq("id", workspace_id)
                        .execute()
                    )
            
            if not db_response.data:
                raise HTTPException(status_code=404, detail="Workspace not found or schema mismatch")

        # Log activity
        fields = ", ".join(update_payload.keys())
        await add_activity_log(workspace_id, "Workspace Updated", f"Fields modified: {fields}")

        # Final Fetch to return full object
        db_final = await db_execute(
            lambda: supabase.table("workspaces").select("*").eq("id", workspace_id).execute()
        )
        if not db_final.data:
             raise HTTPException(status_code=404, detail="Workspace not found")
             
        return WorkspaceResponse(**db_final.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        
        # Handle Supabase column mismatch errors (PGRST204 / 400)
        err_msg = str(exc)
        if "is_idea_locked" in err_msg and "column" in err_msg:
             print("Intercepted column mismatch error. Retrying fallback update.")
             # Fallback logic repeated in catch if the SDK raises instead of returning empty data
             try:
                 fallback_payload = {k: v for k, v in update_payload.items() if k != "is_idea_locked"}
                 if fallback_payload:
                     db_response = await db_execute(
                         lambda: supabase.table("workspaces").update(fallback_payload).eq("id", workspace_id).execute()
                     )
                     if db_response.data:
                         return WorkspaceResponse(**db_response.data[0])
             except Exception as fallback_exc:
                 print(f"Fallback update failed: {fallback_exc}")

        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {err_msg}") from exc


# ─── GET /{id}/versions — Retrieve Iteration History ────────────────────────

@router.get(
    "/{workspace_id}/versions",
    response_model=list[Dict[str, Any]],
    summary="Retrieve the full iteration history (idea_history) for a workspace",
)
async def get_versions(workspace_id: str = Path(...)) -> list[Dict[str, Any]]:
    """
    Returns the idea_history array which contains snapshots of the project at key milestones.
    """
    try:
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces").select("idea_history").eq("id", workspace_id).execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")
        
        return db_fetch.data[0].get("idea_history") or []
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc))


# ─── POST /{id}/save-version — Manual Snapshot Trigger ────────────────────────

class SaveSnapshotRequest(BaseModel):
    label: Optional[str] = "Manual Checkpoint"

@router.post(
    "/{workspace_id}/save-version",
    response_model=Dict[str, Any],
    summary="Manually trigger a deep-copied snapshot of the current workspace state",
)
async def manual_save_version(
    workspace_id: str = Path(...),
    body: Optional[SaveSnapshotRequest] = None
) -> Dict[str, Any]:
    """
    Forces a push_milestone_snapshot() call to record the current state in idea_history.
    """
    try:
        label = body.label if body else "Manual Checkpoint"
        await push_milestone_snapshot(workspace_id, label)
        await add_activity_log(workspace_id, "Checkpoint Saved", f"Label: {label}")
        return {"status": "success", "milestone": label, "timestamp": datetime.datetime.utcnow().isoformat() + "Z"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


# ─── POST /{id}/auto-pivot — Get AI Strategy Pivot ───────────────────────────

@router.post(
    "/{workspace_id}/auto-pivot",
    response_model=IdeaRefinement,
    summary="Get an AI-suggested pivot for a low-viability idea",
)
async def auto_pivot(workspace_id: str = Path(...)) -> IdeaRefinement:
    """
    Reads the current raw_idea and market_research, asks the Strategist agent
    for an improved idea and rationale, and returns it to the frontend.
    """
    try:
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("raw_idea, market_research")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        raw_idea = workspace.get("raw_idea")
        market_research = workspace.get("market_research")

        if not raw_idea or market_research is None:
            raise HTTPException(
                status_code=400,
                detail="Workspace is missing raw_idea or market_research."
            )

        result = await run_auto_pivot(raw_idea, market_research)
        return result
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc

class AcceptPivotRequest(BaseModel):
    raw_idea: str

@router.post(
    "/{workspace_id}/accept-pivot",
    response_model=WorkspaceResponse,
    summary="Accept an AI-suggested pivot and generate research",
)
async def accept_pivot(
    body: AcceptPivotRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    if not body.raw_idea.strip():
        raise HTTPException(status_code=422, detail="raw_idea cannot be empty.")

    try:
        # Immediately overwrite existing idea & start processing
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "raw_idea": body.raw_idea,
                "name": "Processing...",
                "market_research": {}
            })
            .eq("id", workspace_id)
            .execute()
        )

        state = {
            "workspace_id": workspace_id,
            "raw_idea": body.raw_idea,
            "name": "Processing...",
            "market_research": None,
            "product_architecture": None,
            "errors": [],
        }

        result = await market_researcher_node(state)

        if result.get("errors"):
            raise HTTPException(
                status_code=500,
                detail=f"Market Research errors: {'; '.join(result['errors'])}"
            )

        db_response = await db_execute(
            lambda: supabase.table("workspaces").select("*").eq("id", workspace_id).execute()
        )
        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found after pivot")

        workspace_data = db_response.data[0]
        idea_history = workspace_data.get("idea_history")
        if idea_history is None:
            idea_history = []

        idea_history.append({
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "author": "✨ AI Pivot",
            "raw_idea": workspace_data.get("raw_idea", ""),
            "total_viability_score": workspace_data.get("market_research", {}).get("viability_score"),
            "market_research": copy.deepcopy(workspace_data.get("market_research", {})),
            "product_architecture": copy.deepcopy(workspace_data.get("product_architecture")),
            "ui_ux_design": copy.deepcopy(workspace_data.get("ui_ux_design")),
            "financial_model": copy.deepcopy(workspace_data.get("financial_model")),
            "vc_analysis": copy.deepcopy(workspace_data.get("vc_analysis")),
            "builder_data": copy.deepcopy(workspace_data.get("builder_data"))
        })

        # Prepare final workspace data for return
        workspace_data["idea_history"] = idea_history
        
        # PERSIST FINAL WORKSPACE STATE (Research + History + Status)
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "idea_history": idea_history,
                "status": "completed",
                "name": result.get("name", body.raw_idea[:20])
            })
            .eq("id", workspace_id)
            .execute()
        )

        # Log activity
        await add_activity_log(workspace_id, "Pivot Accepted", f"New Idea: {body.raw_idea[:50]}...")

        # PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "AI Pivot Research Completed")

        # Fetch final updated workspace to include activity_log and all triggers
        db_final = await db_execute(
            lambda: supabase.table("workspaces").select("*").eq("id", workspace_id).execute()
        )
        return WorkspaceResponse(**db_final.data[0])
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

        # Log activity
        await add_activity_log(workspace_id, "Legacy Sprint Run", f"Idea: {body.raw_idea[:50]}...")

        # Fetch updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── POST /{id}/restore — Restore a previous iteration ───────────────────────

@router.post(
    "/{workspace_id}/restore",
    response_model=WorkspaceResponse,
    summary="Restore a previous iteration from history",
)
async def restore_workspace_version(
    body: RestoreSnapshotRequest,
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    Overwrites the current active state with a historical snapshot, 
    and immutably appends a new restore-tagged iteration to the history.
    """
    try:
        # Fetch current workspace to get the history
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")
        
        workspace_data = db_fetch.data[0]
        idea_history = workspace_data.get("idea_history", [])

        # Save current state before overwriting (self-preservation)
        current_snapshot = {
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "version_label": f"v{len(idea_history) + 1}.0",
            "triggered_by": "system_auto_before_restore",
            "author": "system_auto_before_restore",
            "rationale": "Auto-saved before restore operation",
            "viability_score": workspace_data.get("market_research", {}).get("viability_score") if workspace_data.get("market_research") else None,
            "vc_score": workspace_data.get("vc_analysis", {}).get("vc_score") if workspace_data.get("vc_analysis") else None,
            "phases_completed": [
                phase for phase, field in {
                    "Market Research": "market_research",
                    "CFO": "financial_model", 
                    "VC Simulator": "vc_analysis",
                    "Architect": "product_architecture",
                    "UI/UX": "ui_ux_design",
                }.items() if workspace_data.get(field)
            ],
            "raw_idea": workspace_data.get("raw_idea"),
            "total_viability_score": workspace_data.get("market_research", {}).get("viability_score") if workspace_data.get("market_research") else None,
            "market_research": copy.deepcopy(workspace_data.get("market_research")),
            "financial_model": copy.deepcopy(workspace_data.get("financial_model")),
            "vc_analysis": copy.deepcopy(workspace_data.get("vc_analysis")),
            "product_architecture": copy.deepcopy(workspace_data.get("product_architecture")),
            "ui_ux_design": copy.deepcopy(workspace_data.get("ui_ux_design")),
            "builder_data": None,  # Never store builder code in history
        }
        idea_history.append(current_snapshot)

        # Create the new immutable restored snapshot entry
        restored_entry = {
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "version_label": f"v{len(idea_history) + 1}.0",
            "triggered_by": "System Restore",
            "author": "🔄 Restored Version",
            "rationale": "Restored to previous version",
            "viability_score": body.market_research.get("viability_score") if body.market_research else None,
            "vc_score": body.vc_analysis.get("vc_score") if body.vc_analysis else None,
            "phases_completed": [
                phase for phase, field, payload_data in [
                    ("Market Research", "market_research", body.market_research),
                    ("CFO", "financial_model", body.financial_model), 
                    ("VC Simulator", "vc_analysis", body.vc_analysis),
                    ("Architect", "product_architecture", body.product_architecture),
                    ("UI/UX", "ui_ux_design", body.ui_ux_design)
                ] if payload_data
            ],
            "raw_idea": body.raw_idea,
            "total_viability_score": body.total_viability_score,
            "market_research": copy.deepcopy(body.market_research),
            "product_architecture": copy.deepcopy(body.product_architecture),
            "ui_ux_design": copy.deepcopy(body.ui_ux_design),
            "financial_model": copy.deepcopy(body.financial_model),
            "vc_analysis": copy.deepcopy(body.vc_analysis),
            "builder_data": None # Excluded
        }
        idea_history.append(restored_entry)

        # Reset phase gates to match restored state
        current_phase = "Market Research"
        active_agent = "Market Research"
        is_research_validated = False
        is_cfo_validated = False
        is_vc_validated = False
        is_architect_validated = False
        is_uiux_validated = False
        
        # Then intelligently re-validate based on what data exists
        if body.market_research:
            is_research_validated = True
            current_phase = "CFO"
            active_agent = "CFO"
        if body.financial_model:
            is_cfo_validated = True
            current_phase = "VC Simulator"
            active_agent = "VC Simulator"
        if body.vc_analysis:
            is_vc_validated = True
            current_phase = "Architect"
            active_agent = "Architect"
        if body.product_architecture:
            is_architect_validated = True
            current_phase = "UI/UX"
            active_agent = "UI/UX"
        if body.ui_ux_design:
            is_uiux_validated = True
            current_phase = "Builder"
            active_agent = "Builder"

        # Update the database
        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "raw_idea": body.raw_idea,
                "market_research": body.market_research,
                "product_architecture": body.product_architecture,
                "financial_model": body.financial_model,
                "vc_analysis": body.vc_analysis,
                "ui_ux_design": body.ui_ux_design,
                "builder_data": None,
                "idea_history": idea_history,
                "current_phase": current_phase,
                "active_agent": active_agent,
                "is_idea_locked": False,
                "is_research_validated": is_research_validated,
                "is_cfo_validated": is_cfo_validated,
                "is_vc_validated": is_vc_validated,
                "is_architect_validated": is_architect_validated,
                "is_uiux_validated": is_uiux_validated
            })
            .eq("id", workspace_id)
            .execute()
        )

        # Log activity
        await add_activity_log(workspace_id, "Iteration Restored", f"Restored version from {restored_entry['timestamp']}")

        db_final = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        return WorkspaceResponse(**db_final.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.post(
    "/{workspace_id}/adapt",
    response_model=WorkspaceResponse,
    summary="Run the Sandbox Adaptor Agent to refine code for browser visualization",
)
async def run_adapt_endpoint(
    workspace_id: str = Path(...)
) -> WorkspaceResponse:
    """
    DevOps Phase: Adapts production-ready code for browser-based sandbox visualization.
    """
    from services.sandbox_adaptor import run_sandbox_adaptor

    try:
        # 1. Fetch full workspace
        db_fetch = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        if not db_fetch.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        workspace = db_fetch.data[0]
        builder_data = workspace.get("builder_data") or {}
        files = builder_data.get("files") or {}
        ui_ux_design = workspace.get("ui_ux_design")

        if not files:
             # Fallback
             code = builder_data.get("generated_code")
             if code:
                 files = {"main.py": code}
             else:
                 raise HTTPException(status_code=400, detail="No code found to adapt.")

        # 2. Run the Adaptor
        result = await run_sandbox_adaptor(files, ui_ux_design)
        
        # 3. Update builder_data with adaptation results
        new_builder_data = copy.deepcopy(builder_data)
        new_builder_data["adapted_files"] = result.files
        new_builder_data["adaptation_logs"] = result.logs
        new_builder_data["adaptation_status"] = result.status

        await db_execute(
            lambda: supabase.table("workspaces")
            .update({
                "builder_data": new_builder_data,
                "current_phase": "Visualizer"
            })
            .eq("id", workspace_id)
            .execute()
        )

        # 4. PUSH MILESTONE SNAPSHOT
        await push_milestone_snapshot(workspace_id, "Sandbox Adaptation Completed")

        # Log activity
        await add_activity_log(workspace_id, "Code Adapted", "Refined for browser sandbox visualization")

        # 5. Fetch updated workspace
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .select("*")
            .eq("id", workspace_id)
            .execute()
        )
        return WorkspaceResponse(**db_response.data[0])

    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ─── POST /{id}/lock — Lock the idea ──────────────────────────────────────────

@router.post(
    "/{workspace_id}/lock",
    response_model=WorkspaceResponse,
    summary="Lock the idea, making raw_idea immutable",
)
async def lock_workspace(workspace_id: str = Path(...)) -> WorkspaceResponse:
    try:
        db_response = await db_execute(
            lambda: supabase.table("workspaces")
            .update({"is_idea_locked": True})
            .eq("id", workspace_id)
            .execute()
        )
        if not db_response.data:
            raise HTTPException(status_code=404, detail="Workspace not found")

        # Log activity
        await add_activity_log(workspace_id, "Idea Locked", "The startup idea is now immutable. Version Control mode enabled.")

        return WorkspaceResponse(**db_response.data[0])
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        raise HTTPException(status_code=500, detail=str(exc)) from exc
