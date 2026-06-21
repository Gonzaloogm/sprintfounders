# Draft Implementation for Initiative 2: SSE Telemetry

The SSE (Server-Sent Events) telemetry requires structural updates without disrupting existing implementations. Following the instructions for SANDBOX MODE, I have scoped out the planned modifications to Next.js frontend files and backend routing.

## 1. Modifications in `backend/routers/workspace_router.py`

Replace standard polling references and configure endpoints to support yielding SSE formatted text data. Using `fastapi.responses.StreamingResponse`:

```python
# Draft additions for workspace_router.py
from fastapi.responses import StreamingResponse
import asyncio

@router.get("/{workspace_id}/stream")
async def stream_workspace_status(workspace_id: str):
    async def event_generator():
        while True:
            # Check DB or cache for updates
            status_data = await check_workspace_status(workspace_id)
            yield f"data: {status_data}\n\n"
            await asyncio.sleep(1) # Poll internal logic or wait for Event Bus push

    return StreamingResponse(event_generator(), media_type="text/event-stream")
```

## 2. Modifications in `frontend/app/workspace/[id]/page.tsx`

Currently, `page.tsx` relies on a polling mechanism with a `checkStatus` function that runs every 3 seconds. The update will replace this with a native `EventSource` implementation to stream real-time workspace updates from the SSE endpoint.

```typescript
// Draft changes for page.tsx
import { useEffect, useState } from 'react';

export default function WorkspacePage({ params }: { params: { id: string } }) {
  const [workspaceData, setWorkspaceData] = useState(null);

  useEffect(() => {
    // Replace the 3-second polling mechanism with an EventSource
    const eventSource = new EventSource(`/api/v1/workspaces/${params.id}/stream`);

    eventSource.onmessage = (event) => {
      const updatedData = JSON.parse(event.data);
      setWorkspaceData(updatedData);
    };

    eventSource.onerror = (error) => {
      console.error("SSE connection error", error);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [params.id]);

  // Rest of rendering logic...
}
```

These changes are currently pending approval.
