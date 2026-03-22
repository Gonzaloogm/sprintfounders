from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
from models.workspace import Workspace
from schemas.workspace import WorkspaceCreate, WorkspaceUpdate
from services.strategist import run_auto_pivot
import uuid

class WorkspaceService:
    @staticmethod
    async def get_all(db: AsyncSession):
        result = await db.execute(select(Workspace))
        return result.scalars().all()

    @staticmethod
    async def get_by_id(db: AsyncSession, workspace_id: str):
        result = await db.execute(select(Workspace).where(Workspace.id == workspace_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(db: AsyncSession, obj_in: WorkspaceCreate):
        db_obj = Workspace(**obj_in.model_dump())
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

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
        
        # Save to history before updating
        history_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "previous_idea": db_obj.raw_idea,
            "new_idea": refinement.improved_idea,
            "rationale": refinement.pivot_rationale
        }
        
        history = list(db_obj.idea_history or [])
        history.append(history_entry)
        db_obj.idea_history = history
        db_obj.raw_idea = refinement.improved_idea
        
        await db.commit()
        await db.refresh(db_obj)
        return db_obj
