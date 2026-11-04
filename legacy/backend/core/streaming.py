import json
import asyncio

async def create_sse_stream(agent_coro, telemetry_generator):
    """
    Creates an SSE stream that yields telemetry messages followed by the final agent result.
    """
    # Start the agent task in the background
    agent_task = asyncio.create_task(agent_coro)

    # Iterate through the telemetry generator while the task is running
    async for msg in telemetry_generator(agent_task):
        yield msg + "\n"

async def standard_telemetry_generator(task, initial_messages):
    for msg in initial_messages:
        yield json.dumps({"status": "info", "message": msg})
        await asyncio.sleep(1)

    thinking_messages = ["Connecting to knowledge graph...", "Synthesizing parameters...", "Applying heuristics...", "Cross-referencing market dynamics..."]
    i = 0
    while not task.done():
        yield json.dumps({"status": "info", "message": thinking_messages[i % len(thinking_messages)]})
        i += 1
        await asyncio.sleep(1.5)

    try:
        result = task.result()
        if hasattr(result, "model_dump"):
            data = result.model_dump()
        else:
            data = result
        yield json.dumps({"status": "complete", "data": data})
    except Exception as e:
        yield json.dumps({"status": "error", "message": str(e)})
