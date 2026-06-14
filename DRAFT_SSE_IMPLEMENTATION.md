# Draft SSE Implementation

This draft outlines the Next.js frontend and `workspace_router.py` modifications for SSE telemetry, maintaining architectural consistency with the system.

## 1. Modifications to `backend/routers/workspace_router.py`

### Goal:
Update the workspace router to expose Server-Sent Events (SSE) endpoints instead of typical REST responses for telemetry-heavy operations, or enhance existing SSE endpoints to handle specific state streams more effectively.

### Proposed Code Changes:

```python
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
import asyncio
from typing import AsyncGenerator

# Assuming auth dependencies and database imports are present
from core.database import supabase, db_execute
from core.auth import get_current_user
from core.streaming import create_sse_stream, standard_telemetry_generator # from core.streaming if it exists

router = APIRouter()

@router.get("/{workspace_id}/stream")
async def stream_workspace_state(
    workspace_id: str,
    request: Request,
    current_user: dict = Depends(get_current_user)
) -> StreamingResponse:
    """
    SSE endpoint to stream real-time state updates for a workspace.
    This replaces or augments the 3-second polling mechanism.
    """
    # 1. Authorize workspace access
    workspace = await db_execute(
        lambda: supabase.table("workspaces").select("*").eq("id", workspace_id).single().execute()
    )
    if not workspace.data or workspace.data.get("user_id") != current_user["id"]:
        raise HTTPException(status_code=404, detail="Workspace not found")

    async def event_generator() -> AsyncGenerator[str, None]:
        # Implementation of the generator, typically watching DB or Redis Pub/Sub
        # This is a simplified draft. A full implementation would likely use standard_telemetry_generator
        # or listen to an event bus.
        last_status = workspace.data.get("status")

        while True:
            if await request.is_disconnected():
                break

            # Re-fetch workspace state
            current_workspace = await db_execute(
                lambda: supabase.table("workspaces").select("status, state_data").eq("id", workspace_id).single().execute()
            )

            if not current_workspace.data:
                 break

            current_status = current_workspace.data.get("status")
            state_data = current_workspace.data.get("state_data", {})

            # Yield SSE formatted data
            yield f"data: {json.dumps({'status': current_status, 'state': state_data})}\n\n"

            # If the process finishes, close stream (optional, client can also close)
            if current_status in ["completed", "failed"]:
                break

            # Polling fallback within generator if Pub/Sub isn't available
            await asyncio.sleep(2)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
```

## 2. Modifications to Next.js Frontend (`frontend/app/workspace/[id]/page.tsx`)

### Goal:
Replace the 3-second `checkStatus` polling mechanism with a native browser `EventSource` to consume the new SSE endpoint, updating the React state immediately when new telemetry is pushed.

### Proposed Code Changes:

```tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';

export default function WorkspacePage() {
  const { id } = useParams();
  const [status, setStatus] = useState<string>('initializing');
  const [workspaceState, setWorkspaceState] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Keep a reference to the EventSource so we can clean it up
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!id) return;

    // Optional: Get auth token if needed for SSE url query params,
    // though cookies are automatically sent with EventSource.

    // Construct the SSE URL
    const sseUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/workspaces/${id}/stream`;

    // Initialize EventSource
    const source = new EventSource(sseUrl, {
      withCredentials: true, // Crucial for authenticated sessions
    });

    eventSourceRef.current = source;

    source.onopen = () => {
      console.log('SSE connection opened.');
      setError(null);
    };

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('Received SSE update:', data);

        if (data.status) {
          setStatus(data.status);
        }

        if (data.state) {
          setWorkspaceState(data.state);
        }

        // Close connection if terminal state reached
        if (['completed', 'failed'].includes(data.status)) {
          source.close();
        }

      } catch (err) {
        console.error('Failed to parse SSE data:', err);
      }
    };

    source.onerror = (err) => {
      console.error('SSE connection error:', err);
      // Close on error to prevent indefinite rapid reconnect attempts if server is down
      source.close();
      setError('Connection to server lost. Refresh to reconnect.');
    };

    // Cleanup function runs when component unmounts
    return () => {
      if (eventSourceRef.current) {
        console.log('Closing SSE connection.');
        eventSourceRef.current.close();
      }
    };
  }, [id]);

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div className="workspace-container p-6">
      <h1 className="text-2xl font-bold mb-4">Workspace: {id}</h1>
      <div className="status-badge mb-6">
        Status: <span className="font-semibold">{status}</span>
      </div>

      {/* Render workspace specific state here */}
      <div className="workspace-content">
        <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
          {JSON.stringify(workspaceState, null, 2)}
        </pre>
      </div>
    </div>
  );
}
```
