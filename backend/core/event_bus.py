import asyncio
from typing import Dict, Any, AsyncGenerator

class EventBus:
    def __init__(self):
        # A dictionary mapping workspace_id to a list of asyncio.Queue
        self._subscribers: Dict[str, list[asyncio.Queue]] = {}

    async def subscribe(self, workspace_id: str) -> AsyncGenerator[Any, None]:
        if workspace_id not in self._subscribers:
            self._subscribers[workspace_id] = []
        
        queue = asyncio.Queue()
        self._subscribers[workspace_id].append(queue)
        
        try:
            while True:
                data = await queue.get()
                yield data
        except asyncio.CancelledError:
            pass
        finally:
            if workspace_id in self._subscribers and queue in self._subscribers[workspace_id]:
                self._subscribers[workspace_id].remove(queue)
                if not self._subscribers[workspace_id]:
                    del self._subscribers[workspace_id]

    async def publish(self, workspace_id: str, data: Any):
        if workspace_id in self._subscribers:
            for queue in self._subscribers[workspace_id]:
                await queue.put(data)

# Singleton instance
event_bus = EventBus()
