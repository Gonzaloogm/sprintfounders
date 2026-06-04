from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.exc import OperationalError
from datetime import datetime
import logging
from models.workspace import Workspace, ProjectEvent
from schemas.workspace import WorkspaceCreate, WorkspaceUpdate, TelemetryCreate
from services.strategist import run_auto_pivot

logger = logging.getLogger("uvicorn.error")

class WorkspaceService:
    @staticmethod
    async def get_all(db: AsyncSession, user_id: str):
        result = await db.execute(select(Workspace).where(Workspace.user_id == user_id))
        return result.scalars().all()

    @staticmethod
    async def get_by_id(db: AsyncSession, workspace_id: str, user_id: str):
        result = await db.execute(select(Workspace).where(Workspace.id == workspace_id, Workspace.user_id == user_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(db: AsyncSession, obj_in: WorkspaceCreate, user_id: str):
        try:
            data = obj_in.model_dump()
            data["user_id"] = user_id
            db_obj = Workspace(**data)
            
            # Explicitly initialize JSON columns as empty dictionaries if missing
            json_fields = [
                "market_research", "financial_model", "vc_analysis", 
                "product_architecture", "ui_ux_design", "builder_data"
            ]
            for field in json_fields:
                if getattr(db_obj, field) is None:
                    setattr(db_obj, field, {})
                    
            db.add(db_obj)
            await db.commit()
            await db.refresh(db_obj)
            return db_obj
        except OperationalError as e:
            await db.rollback()
            logger.error(f"DATABASE ERROR: OperationalError during creation. Potential lock. {e}")
            raise e

    @staticmethod
    async def update(db: AsyncSession, db_obj: Workspace, obj_in: WorkspaceUpdate):
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    @staticmethod
    async def delete(db: AsyncSession, db_obj: Workspace):
        await db.delete(db_obj)
        await db.commit()
        return True

    @staticmethod
    async def auto_pivot(db: AsyncSession, db_obj: Workspace):
        if not db_obj.raw_idea or not db_obj.market_research:
            return None
        
        refinement = await run_auto_pivot(db_obj.raw_idea, db_obj.market_research)
        
        # Return the refinement object directly - don't update DB yet
        return {
            "improved_idea": refinement.improved_idea,
            "pivot_rationale": refinement.pivot_rationale
        }

    @staticmethod
    async def save_version(db: AsyncSession, db_obj: Workspace, rationale: str = "Manual Snapshot"):
        history_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "raw_idea": db_obj.raw_idea,
            "market_research": db_obj.market_research,
            "financial_model": db_obj.financial_model,
            "vc_analysis": db_obj.vc_analysis,
            "product_architecture": db_obj.product_architecture,
            "rationale": rationale
        }
        
        history = list(db_obj.idea_history or [])
        history.append(history_entry)
        db_obj.idea_history = history
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    @staticmethod
    async def accept_pivot(db: AsyncSession, db_obj: Workspace, improved_idea: str):
        # Save to history before updating (Versioned)
        await WorkspaceService.save_version(db, db_obj, rationale=f"Strategic Pivot to: {improved_idea[:30]}...")
        
        db_obj.raw_idea = improved_idea
        db_obj.is_idea_locked = True
        db_obj.current_phase = "RESEARCH"
        
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    @staticmethod
    async def validate_phase_access(db_obj: Workspace, target_phase: str):
        """
        Enforce strict sequential gating between agent phases.
        Returns (True, None) if allowed, (False, error_message) if blocked.
        """
        target_phase = target_phase.upper()
        
        # Rule 1: RESEARCH is always allowed
        if target_phase == "RESEARCH":
            return True, None
            
        # Rule 2: CFO requires Market Research AND Locked Idea AND Research Validated
        if target_phase == "CFO":
            if not db_obj.is_research_validated:
                return False, "Phase Gating Violation: Complete and Validate Research first."
            return True, None
            
        # Rule 3: Subsequent phases require previous validation
        if target_phase == "VC":
            if not db_obj.is_cfo_validated:
                return False, "Phase Gating Violation: CFO Audit must be validated."
            return True, None
            
        if target_phase == "ARCHITECT":
            if not db_obj.is_vc_validated:
                return False, "Phase Gating Violation: VC Simulator must be validated."
            return True, None
            
        if target_phase == "UIUX":
            if not db_obj.is_architect_validated:
                return False, "Phase Gating Violation: Technical Architecture must be validated."
            return True, None
            
        if target_phase in ["BUILDER", "VISUALIZER"]:
            if not db_obj.is_uiux_validated:
                return False, "Phase Gating Violation: UI/UX Blueprint must be validated."
            return True, None
            
        return True, None

    @staticmethod
    async def log_event(db: AsyncSession, obj_in: TelemetryCreate):
        db_event = ProjectEvent(
            workspace_id=obj_in.workspace_id,
            type=obj_in.type,
            message=obj_in.message
        )
        db.add(db_event)
        await db.commit()
        await db.refresh(db_event)
        return db_event

    @staticmethod
    async def get_events(db: AsyncSession, workspace_id: str):
        result = await db.execute(
            select(ProjectEvent)
            .where(ProjectEvent.workspace_id == workspace_id)
            .order_by(ProjectEvent.created_at.desc())
        )
        return result.scalars().all()
