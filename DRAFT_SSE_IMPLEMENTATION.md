# Draft SSE Implementation

This draft outlines the proposed changes to implement SSE telemetry.

## 1. Backend Changes

### `backend/routers/workspace_router.py`
We need to remove the polling mechanisms and integrate SSE events instead. The current `checkStatus` functionality will be handled via SSE.

### `backend/routers/sse_router.py`
We will expand the existing SSE functionality to broadcast detailed status updates for the workspace. Currently, `sse_router.py` likely has a basic setup, we need to ensure it's connected to our internal event bus or state management system to push updates as they happen.

## 2. Frontend Changes

### `frontend/app/workspace/[id]/page.tsx`
- Remove the existing `setInterval` and `checkStatus` polling mechanisms.
- Implement an `EventSource` connection to `/api/v1/sse/workspace/{id}` (or similar endpoint).
- Listen to specific events (e.g., `status_update`, `agent_log`, `completion`) and update the local state using React hooks.
- Handle reconnection scenarios using standard EventSource error handlers.

```typescript
// Draft Example of EventSource Implementation
useEffect(() => {
  const source = new EventSource(`/api/v1/workspaces/${id}/stream`);

  source.onmessage = (event) => {
    const data = JSON.parse(event.data);
    // update state based on data
  };

  source.addEventListener('agent_log', (event) => {
     // handle specific agent logs
  });

  return () => {
    source.close();
  };
}, [id]);
```

*Note: This is a DRAFT document created under AUTONOMOUS BATCHING execution orders and does not represent live code changes to these files.*
