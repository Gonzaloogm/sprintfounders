from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from fastapi.encoders import jsonable_encoder
from core.event_bus import event_bus
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
import logging
import re

logger = logging.getLogger('uvicorn.error')
from schemas.workspace import (
    WorkspaceCreate, WorkspaceUpdate, WorkspaceOut, ResearchInput, 
    PivotSuggestion, PivotAccept, TelemetryCreate, ProjectEventOut,
    PhaseValidation, PhaseUpdate
)
from services.workspace_service import WorkspaceService
from core.database import get_db
from core.auth import get_current_user
from models.workspace import Workspace

# Agent Service Imports
import asyncio
from fastapi.responses import StreamingResponse
from google import genai
from core.llm_utils import generate_content_with_retry

import json
from services.market_researcher import run_market_research
from services.product_architect import run_product_architect
from services.cfo_agent import run_cfo
from services.vc_agent import run_vc
from services.vc_pivot import run_vc_pivot
from services.uiux_agent import run_uiux_agent
from services.builder_agent import BuilderAgent, run_builder_phase, BUILDER_PHASES

router = APIRouter()


def extract_project_name(raw_idea: str) -> Optional[str]:
    """Extract project name from idea text."""
    if not raw_idea:
        return None

    stripped = raw_idea.strip()

    # Pattern 1: "ProjectName is a..." or "ProjectName helps..."
    match = re.match(
        r'^([A-Z][a-zA-Z0-9]{2,20}(?:\s[A-Z][a-zA-Z0-9]{2,15})?)'
        r'\s+(?:is|helps|enables|allows|provides|lets|makes)',
        stripped
    )
    if match:
        name = match.group(1).strip()
        generic = {'The', 'This', 'Our', 'My', 'A', 'An', 'We',
                   'It', 'They', 'Platform', 'App', 'Tool', 'System'}
        if name not in generic and len(name) >= 3:
            return name

    # Pattern 2: First word if CamelCase (e.g. VendorScope, TaskHive)
    first_word = stripped.split()[0] if stripped else ''
    if first_word and len(first_word) >= 3 and re.match(r'^[A-Z][a-z]+[A-Z]', first_word):
        return first_word

    return None


async def _get_owned_workspace(workspace_id: str, user_id: str, db: AsyncSession) -> Workspace:
    """Fetch workspace with ownership verification."""
    ws = await WorkspaceService.get_by_id(db, workspace_id, user_id)
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return ws

def build_sprint_context(db_obj: Workspace) -> dict:
    return {
        "raw_idea": db_obj.raw_idea,
        "market_research": db_obj.market_research or {},
        "financial_model": db_obj.financial_model or {},
        "vc_analysis": db_obj.vc_analysis or {},
        "product_architecture": db_obj.product_architecture or {},
        "ui_ux_design": db_obj.ui_ux_design or {}
    }

@router.get("/workspaces", response_model=List[WorkspaceOut])
async def read_workspaces(user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await WorkspaceService.get_all(db, user_id)

@router.post("/workspaces", response_model=WorkspaceOut, status_code=status.HTTP_201_CREATED)
async def create_workspace(workspace: WorkspaceCreate, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    workspace.is_idea_locked = False
    workspace.current_phase = "RESEARCH"

    # Auto-extract name from idea if not provided
    if not workspace.name or workspace.name in ["Unnamed Project", "New Project", ""]:
        if workspace.raw_idea:
            extracted = extract_project_name(workspace.raw_idea)
            if extracted:
                workspace.name = extracted

    return await WorkspaceService.create(db, workspace, user_id)

@router.get("/workspaces/{workspace_id}", response_model=WorkspaceOut)
async def read_workspace(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    return db_obj

@router.patch("/workspaces/{workspace_id}", response_model=WorkspaceOut)
async def update_workspace(workspace_id: str, obj_in: WorkspaceUpdate, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    updated_obj = await WorkspaceService.update(db, db_obj, obj_in)
    await event_bus.publish(normalized_id, jsonable_encoder(updated_obj))
    return updated_obj

@router.post("/telemetry", response_model=ProjectEventOut)
async def log_telemetry(payload: TelemetryCreate, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await WorkspaceService.log_event(db, payload)

@router.get("/workspaces/{workspace_id}/events", response_model=List[ProjectEventOut])
async def get_workspace_events(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    await _get_owned_workspace(normalized_id, user_id, db)
    return await WorkspaceService.get_events(db, normalized_id)

@router.delete("/workspaces/{workspace_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_workspace(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    await WorkspaceService.delete(db, db_obj)
    return None

@router.patch("/workspaces/{workspace_id}/validate-phase", response_model=WorkspaceOut)
async def validate_phase_endpoint(workspace_id: str, payload: PhaseValidation, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    
    phase = payload.phase.upper()
    if phase == "RESEARCH" or phase == "MARKET RESEARCH":
        db_obj.is_research_validated = True
        db_obj.current_phase = "CFO"
        db_obj.active_agent = "CFO"
    elif phase == "CFO":
        db_obj.is_cfo_validated = True
        db_obj.current_phase = "VC"
        db_obj.active_agent = "VC Simulator"
    elif phase == "VC SIMULATOR" or phase == "VC":
        db_obj.is_vc_validated = True
        db_obj.current_phase = "ARCHITECT"
        db_obj.active_agent = "Architect"
    elif phase == "ARCHITECT":
        db_obj.is_architect_validated = True
        db_obj.current_phase = "UIUX"
        db_obj.active_agent = "UI/UX"
    elif phase == "UIUX" or phase == "UI/UX":
        db_obj.is_uiux_validated = True
        db_obj.current_phase = "BUILDER"
        db_obj.active_agent = "Builder"
    else:
        raise HTTPException(status_code=400, detail={"error": "Phase Gating Violation", "message": "Invalid phase specified for validation."})
        
    await db.commit()
    await db.refresh(db_obj)
    await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
    return db_obj

@router.post("/workspaces/{workspace_id}/research")
async def run_research_endpoint(workspace_id: str, payload: ResearchInput, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    
    if payload.raw_idea and payload.raw_idea.strip() != "":
        db_obj.raw_idea = payload.raw_idea.strip()
    
    if not db_obj.raw_idea or db_obj.raw_idea.strip() == "":
        raise HTTPException(status_code=400, detail="Project idea (raw_idea) is required to start research")
    
    db_obj.active_agent = "Market Research"
    db_obj.current_phase = "RESEARCH"
    await db.commit()
    
    async def event_generator():
        yield f"data: {json.dumps({'status': 'running', 'message': 'Starting Market Research...'})}\n\n"
        
        try:
            result = await run_market_research(db_obj.raw_idea)
            market_data = result.model_dump()
            
            vs = market_data.get("viability_scoring", {})
            total_score = (
                vs.get("pain_score", 0) +
                vs.get("saturation_score", 0) +
                vs.get("technical_score", 0) +
                vs.get("monetization_score", 0)
            )
            market_data["viability_score"] = total_score
            market_data["viability_level"] = "High" if total_score > 75 else ("Moderate" if total_score >= 40 else "Low")
            
            # Strict schema validation
            from schemas.agent_results import MarketResearchResult
            MarketResearchResult.model_validate(result.model_dump())
            
            db_obj.market_research = market_data
            
            # Auto-Naming
            if not db_obj.name or db_obj.name in ["Unnamed Project", "New Project", ""]:
                # Fast path: regex extraction from idea text
                extracted = extract_project_name(db_obj.raw_idea or "")
                if extracted:
                    db_obj.name = extracted
                else:
                    # Slow path: LLM-generated name
                    try:
                        import os
                        client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
                        prompt = f"Based on this idea, give a short, punchy 1-3 word startup name. Just the name, no quotes or explanation.\nIdea: {db_obj.raw_idea}"
                        name_response = await generate_content_with_retry(client,
                            model="gemini-2.5-flash",
                            contents=prompt
                        )
                        if name_response.text:
                            db_obj.name = name_response.text.strip().replace('"', '')
                    except Exception as e:
                        logger.error(f"Failed to auto-name project: {e}")

            db_obj.current_phase = "RESEARCH"
            await WorkspaceService.save_version(db, db_obj, rationale="Market Research Protocol Completed")
            
            await db.commit()
            await db.refresh(db_obj)
            await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
            
            yield f"data: {json.dumps({'status': 'complete', 'data': jsonable_encoder(db_obj)})}\n\n"
        except Exception as exc:
            db_obj.active_agent = None
            try:
                await db.commit()
            except Exception as commit_exc:
                logger.error(f"Commit failed: {commit_exc}")
            yield f"data: {json.dumps({'status': 'error', 'detail': str(exc)})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

@router.post("/workspaces/{workspace_id}/auto-pivot", response_model=PivotSuggestion)
async def auto_pivot_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    
    suggestion = await WorkspaceService.auto_pivot(db, db_obj)
    if not suggestion:
        raise HTTPException(status_code=400, detail="Could not auto-pivot. Ensure idea and research exist.")
    return suggestion

@router.post("/workspaces/{workspace_id}/accept-pivot", response_model=WorkspaceOut)
async def accept_pivot_endpoint(workspace_id: str, payload: PivotAccept, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    
    updated_obj = await WorkspaceService.accept_pivot(db, db_obj, payload.improved_idea)
    await event_bus.publish(normalized_id, jsonable_encoder(updated_obj))
    return updated_obj

@router.get("/workspaces/{workspace_id}/versions", response_model=List[dict])
async def get_workspace_versions(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    return db_obj.idea_history or []

@router.post("/workspaces/{workspace_id}/save-version", response_model=WorkspaceOut)
async def save_workspace_version(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    
    updated_obj = await WorkspaceService.save_version(db, db_obj, rationale="Manual System Snapshot")
    await event_bus.publish(normalized_id, jsonable_encoder(updated_obj))
    return updated_obj

@router.post("/workspaces/{workspace_id}/architect", response_model=WorkspaceOut)
async def run_architect_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        is_allowed, error_msg = await WorkspaceService.validate_phase_access(db_obj, "ARCHITECT")
        if not is_allowed:
            raise HTTPException(status_code=400, detail={"error": "Phase Gating Violation", "message": error_msg})

        if not db_obj.market_research or not db_obj.vc_analysis:
            raise HTTPException(status_code=400, detail={"error": "Data Missing", "message": "Market Research and VC Analysis required before Architect phase"})
            
        sprint_context = build_sprint_context(db_obj)
        result = await run_product_architect(sprint_context)
        db_obj.product_architecture = result.model_dump()
        db_obj.current_phase = "UI/UX"
        await db.commit()
        await db.refresh(db_obj)
        await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise
    except Exception as exc:
        await db.rollback()
        try:
            await db.commit()
        except Exception as commit_exc:
            logger.error(f"Failed to commit transaction during exception handling: {commit_exc}")
        raise HTTPException(status_code=500, detail=f"Architect Agent failed: {str(exc)}")

@router.post("/workspaces/{workspace_id}/cfo", response_model=WorkspaceOut)
async def run_cfo_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        is_allowed, error_msg = await WorkspaceService.validate_phase_access(db_obj, "CFO")
        if not is_allowed:
            raise HTTPException(status_code=400, detail={"error": "Phase Gating Violation", "message": error_msg})

        if not db_obj.market_research:
            raise HTTPException(status_code=400, detail={"error": "Data Missing", "message": "Market Research required before CFO phase"})
            
        result = await run_cfo(db_obj.raw_idea, db_obj.market_research)
        
        # Strict schema validation before DB commit
        from schemas.agent_results import FinancialModelResult
        FinancialModelResult.model_validate(result.model_dump(by_alias=True))
        
        db_obj.financial_model = result.model_dump(by_alias=True)
        db_obj.current_phase = "VC"
        
        # Automatic Sync Trigger
        await WorkspaceService.save_version(db, db_obj, rationale="CFO Audit Protocol Completed")
        
        await db.commit()
        await db.refresh(db_obj)
        await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise
    except Exception as exc:
        await db.rollback()
        try:
            await db.commit()
        except Exception as commit_exc:
            logger.error(f"Failed to commit transaction during exception handling: {commit_exc}")
        raise HTTPException(status_code=500, detail=f"CFO Agent failed: {str(exc)}")

@router.post("/workspaces/{workspace_id}/vc", response_model=WorkspaceOut)
async def run_vc_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        is_allowed, error_msg = await WorkspaceService.validate_phase_access(db_obj, "VC")
        if not is_allowed:
            raise HTTPException(status_code=400, detail={"error": "Phase Gating Violation", "message": error_msg})

        if not db_obj.market_research or not db_obj.financial_model:
            raise HTTPException(status_code=400, detail={"error": "Data Missing", "message": "Market Research and Financial Model required before VC phase"})
            
        # Verify market_research is not an empty shell
        missing_mr = [k for k in ["market_size_estimation", "icp"] if k not in db_obj.market_research]
        if missing_mr:
            raise HTTPException(
                status_code=400, 
                detail=f"Market Research is incomplete (missing: {', '.join(missing_mr)}). Please trigger the Market Research agent again."
            )
            
        # Verify financial_model is not an empty shell
        missing_fm = [k for k in ["pricing_tiers", "burn_rate_analysis"] if k not in db_obj.financial_model]
        if missing_fm:
            raise HTTPException(
                status_code=400, 
                detail=f"Financial Model is incomplete (missing: {', '.join(missing_fm)}). Please trigger the CFO agent again."
            )
            
        # run_vc is synchronous, use to_thread
        result = await asyncio.to_thread(run_vc, db_obj.raw_idea, db_obj.market_research, db_obj.financial_model)
        db_obj.vc_analysis = result # already a dict
        db_obj.current_phase = "ARCHITECT"
        await db.commit()
        await db.refresh(db_obj)
        await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise

@router.post("/workspaces/{workspace_id}/vc-pivot", response_model=WorkspaceOut)
async def run_vc_pivot_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        if not db_obj.market_research or not db_obj.vc_analysis:
            raise HTTPException(status_code=400, detail="Market Research and VC Analysis required before Pivot")
            
        original_market_research = db_obj.market_research
        original_vc_analysis = db_obj.vc_analysis
        
        db_obj.market_research = None
        db_obj.financial_model = None
        db_obj.vc_analysis = None
        db_obj.product_architecture = None
        db_obj.ui_ux_design = None
        db_obj.builder_data = None
        
        db_obj.is_idea_locked = False
        db_obj.is_research_validated = False
        db_obj.is_cfo_validated = False
        db_obj.is_vc_validated = False
        db_obj.is_architect_validated = False
        db_obj.is_uiux_validated = False
        
        db_obj.current_phase = "RESEARCH"
        db_obj.active_agent = "Market Research"
        
        await db.commit()
        await db.refresh(db_obj)
        
        payload = jsonable_encoder(db_obj)
        payload["pivot_status"] = "Analyzing VC feedback..."
        await event_bus.publish(normalized_id, payload)
        
        result = await run_vc_pivot(db_obj.raw_idea, original_market_research, original_vc_analysis)
        db_obj.market_research = result # Overwrite with pivoted research
        
        await db.commit()
        await db.refresh(db_obj)
        
        payload = jsonable_encoder(db_obj)
        payload["pivot_status"] = "Research complete. Updating strategy..."
        await event_bus.publish(normalized_id, payload)
        
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise

@router.post("/workspaces/{workspace_id}/uiux", response_model=WorkspaceOut)
async def run_uiux_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        is_allowed, error_msg = await WorkspaceService.validate_phase_access(db_obj, "UIUX")
        if not is_allowed:
            raise HTTPException(status_code=400, detail={"error": "Phase Gating Violation", "message": error_msg})

        if not db_obj.product_architecture:
            raise HTTPException(status_code=400, detail={"error": "Data Missing", "message": "Product Architecture required before UI/UX phase"})
            
        sprint_context = build_sprint_context(db_obj)
        result = await run_uiux_agent(sprint_context)
        db_obj.ui_ux_design = result.model_dump()
        db_obj.current_phase = "BUILDER"
        await db.commit()
        await db.refresh(db_obj)
        await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise

@router.post("/workspaces/{workspace_id}/build", response_model=WorkspaceOut)
async def build_mvp(
    workspace_id: str,
    phase: int = 1,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        is_allowed, error_msg = await WorkspaceService.validate_phase_access(db_obj, "BUILDER")
        if not is_allowed:
            raise HTTPException(status_code=400, detail={"error": "Phase Gating Violation", "message": error_msg})

        if not db_obj.product_architecture:
            raise HTTPException(400, "Run Architect before Builder")
        
        # Get existing files from current builder_data
        existing_builder = db_obj.builder_data or {}
        existing_files = existing_builder.get("files", {})
        current_phase = existing_builder.get("current_phase", 0)
        
        # Validate phase sequence
        if phase > current_phase + 1 and phase > 1:
            raise HTTPException(
                400, 
                f"Must complete phase {current_phase + 1} before phase {phase}"
            )
        
        result = await run_builder_phase(
            db_obj.raw_idea,
            db_obj.product_architecture,
            db_obj.ui_ux_design or {},
            phase,
            existing_files if phase > 1 else {}
        )
        
        # Merge new files with existing
        merged_files = {**existing_files, **result.get("files", {})}
        
        db_obj.builder_data = {
            **existing_builder,
            "files": merged_files,
            "current_phase": phase,
            "total_phases": 5,
            "status": "complete" if phase >= 5 else "in_progress",
            "execution_logs": result.get("execution_logs", ""),
            "generated_at": result.get("generated_at"),
            "phase_name": BUILDER_PHASES[phase]["name"]
        }
        
        db_obj.current_phase = "COMPLETED" if phase >= 5 else "BUILDER"
        await db.commit()
        await db.refresh(db_obj)
        await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise

class IterationInput(BaseModel):
    user_prompt: str

@router.post("/workspaces/{workspace_id}/build/iterate", response_model=WorkspaceOut)
async def run_build_iterate_endpoint(workspace_id: str, payload: IterationInput, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        builder_data = db_obj.builder_data or {}
        current_files = builder_data.get("files", {})
        
        result = await BuilderAgent.run_builder_iteration(
            normalized_id, 
            current_files, 
            payload.user_prompt, 
            builder_data.get("current_phase_index", 0),
            db_obj.ui_ux_design
        )
        db_obj.builder_data = result
        await db.commit()
        await db.refresh(db_obj)
        await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise

@router.post("/workspaces/{workspace_id}/build/next-phase", response_model=WorkspaceOut)
async def run_build_next_phase_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        builder_data = db_obj.builder_data or {}
        current_files = builder_data.get("files", {})
        phase_index = builder_data.get("current_phase_index", 0)
        
        roadmap = []
        if db_obj.product_architecture:
            roadmap = db_obj.product_architecture.get("roadmap", [])
            
        result = await BuilderAgent.run_builder_phase(
            normalized_id, 
            current_files, 
            roadmap,
            phase_index,
            db_obj.ui_ux_design,
            None
        )
        db_obj.builder_data = result
        await db.commit()
        await db.refresh(db_obj)
        await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise

@router.post("/workspaces/{workspace_id}/fix", response_model=WorkspaceOut)
async def run_fix_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        normalized_id = workspace_id.replace('-', '')
        db_obj = await _get_owned_workspace(normalized_id, user_id, db)
        
        builder_data = db_obj.builder_data or {}
        current_files = builder_data.get("files", {})
        phase_index = builder_data.get("current_phase_index", 0)
        error_logs = builder_data.get("execution_logs", "")
        roadmap = []
        if db_obj.product_architecture:
            roadmap = db_obj.product_architecture.get("roadmap", [])
            
        result = await BuilderAgent.repair_code(
            normalized_id, 
            current_files, 
            error_logs,
            phase_index,
            roadmap,
            db_obj.product_architecture
        )
        db_obj.builder_data = result
        await db.commit()
        await db.refresh(db_obj)
        await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
        return db_obj
    except asyncio.CancelledError:
        await db.rollback()
        raise

@router.put("/workspaces/{workspace_id}/phase", response_model=WorkspaceOut)
async def update_phase(
    workspace_id: str,
    payload: PhaseUpdate,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update workspace phase without triggering any agent."""
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    db_obj.current_phase = payload.current_phase
    await db.commit()
    await db.refresh(db_obj)
    await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
    return db_obj

@router.patch("/workspaces/{workspace_id}/reset-sprint", response_model=WorkspaceOut)
async def reset_sprint_endpoint(workspace_id: str, user_id: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    normalized_id = workspace_id.replace('-', '')
    db_obj = await _get_owned_workspace(normalized_id, user_id, db)
    
    # Nuclear Reset Logic
    db_obj.is_idea_locked = False
    db_obj.is_research_validated = False
    db_obj.is_cfo_validated = False
    db_obj.is_vc_validated = False
    db_obj.is_architect_validated = False
    db_obj.is_uiux_validated = False
    
    db_obj.market_research = None
    db_obj.financial_model = None
    db_obj.vc_analysis = None
    # We keep raw_idea but everything else is purged
    
    db_obj.current_phase = "RESEARCH"
    db_obj.active_agent = "Market Research"
    
    await db.commit()
    await db.refresh(db_obj)
    await event_bus.publish(normalized_id, jsonable_encoder(db_obj))
    return db_obj
