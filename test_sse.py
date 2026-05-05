import asyncio
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
import uvicorn
from threading import Thread
import time
import json

app = FastAPI()

async def event_stream():
    yield json.dumps({"status": "info", "message": "Starting..."}) + "\n"
    await asyncio.sleep(1)
    yield json.dumps({"status": "info", "message": "Processing..."}) + "\n"
    await asyncio.sleep(1)
    yield json.dumps({"status": "complete", "data": {"result": "success"}}) + "\n"

@app.get("/stream")
async def stream():
    return StreamingResponse(event_stream(), media_type="text/event-stream")

def run_server():
    uvicorn.run(app, host="127.0.0.1", port=8001)

if __name__ == "__main__":
    t = Thread(target=run_server, daemon=True)
    t.start()
    time.sleep(1)
    import urllib.request
    with urllib.request.urlopen("http://127.0.0.1:8001/stream") as f:
        for line in f:
            print(line.decode().strip())
