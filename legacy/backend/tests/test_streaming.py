import pytest
import asyncio
import json
from core.streaming import create_sse_stream, standard_telemetry_generator

@pytest.mark.asyncio
async def test_standard_telemetry_generator():
    async def dummy_agent():
        await asyncio.sleep(2.5)
        return {"result": "success"}

    task = asyncio.create_task(dummy_agent())
    generator = standard_telemetry_generator(task, ["Initial message"])

    messages = []
    async for msg in generator:
        messages.append(json.loads(msg))

    assert len(messages) >= 2
    assert messages[0]["status"] == "info"
    assert messages[0]["message"] == "Initial message"
    assert messages[-1]["status"] == "complete"
    assert messages[-1]["data"] == {"result": "success"}

@pytest.mark.asyncio
async def test_standard_telemetry_generator_error():
    async def error_agent():
        await asyncio.sleep(1)
        raise ValueError("Something failed")

    task = asyncio.create_task(error_agent())
    generator = standard_telemetry_generator(task, ["Initial"])

    messages = []
    async for msg in generator:
        messages.append(json.loads(msg))

    assert messages[-1]["status"] == "error"
    assert messages[-1]["message"] == "Something failed"
