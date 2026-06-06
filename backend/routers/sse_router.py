import json
import asyncio
from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from core.event_bus import event_bus
from core.database import supabase, db_execute

router = APIRouter(prefix="/workspaces", tags=["sse"])

@router.get("/{id}/stream")
async def workspace_stream(id: str, request: Request):
    """
    Streams workspace updates via Server-Sent Events.
    """
    async def event_generator():
        # First yield the current state immediately
        try:
            res = await db_execute(lambda: supabase.table("workspaces").select("*").eq("id", id).execute())
            if res.data:
                yield f"data: {json.dumps(res.data[0])}\n\n"
        except Exception as e:
            pass # Suppress DB errors on initial load
        
        # Then subscribe to the event bus
        async for data in event_bus.subscribe(id):
            if await request.is_disconnected():
                break
            # Convert data to JSON and yield in SSE format
            yield f"data: {json.dumps(data)}\n\n"
            
    return StreamingResponse(event_generator(), media_type="text/event-stream")
