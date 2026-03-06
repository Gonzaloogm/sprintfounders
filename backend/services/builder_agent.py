"""
builder_agent.py
─────────────────────────────────────────────────────────────────────────────
MVP Builder Agent powered by E2B Cloud Sandboxing.
Generates a Python/FastAPI PoC from architecture data and executes it.
"""

import os
import json
from google import genai
from e2b_code_interpreter import Sandbox
from pydantic import BaseModel
from typing import Dict, Any, Optional

# ─── System Prompt ────────────────────────────────────────────────────────────

_BUILDER_SYSTEM_PROMPT = (
    "You are an Expert Python Backend Engineer specializing in Rapid Prototyping. "
    "Your goal is to take a startup idea and its Product Architecture and generate "
    "a single, self-contained, functional Proof of Concept (PoC) Python script.\n\n"
    "INSTRUCTIONS:\n"
    "1. Use FastAPI for the API framework.\n"
    "2. Use SQLite as an in-memory database (using SQLAlchemy or similar) to store data.\n"
    "3. Implement the core data models and at least one primary API endpoint mentioned in the architecture.\n"
    "4. CRITICAL: Include a 'TestClient' block at the bottom of the script using `fastapi.testclient.TestClient`. "
    "This block must: \n"
    "   - Instantiate the TestClient with your FastAPI app.\n"
    "   - Make at least one mock POST or GET request to your endpoint.\n"
    "   - Print the response status and JSON body to stdout.\n"
    "5. THE SCRIPT MUST BE FULLY SELF-CONTAINED. Include all necessary imports.\n"
    "6. OUTPUT ONLY RAW PYTHON CODE. Do not include markdown blocks, explanations, or any other text."
)

# ─── Builder Function ─────────────────────────────────────────────────────────

async def run_builder(workspace_id: str, raw_idea: str, architecture_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generates and executes a PoC script in an E2B Sandbox.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    # 1. Prepare Prompt
    prompt = (
        f"STARTUP IDEA: {raw_idea}\n\n"
        f"PRODUCT ARCHITECTURE:\n{json.dumps(architecture_data, indent=2)}\n\n"
        f"Write the self-contained FastAPI PoC script now."
    )

    # 2. Generate Code
    try:
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
            config={
                "system_instruction": _BUILDER_SYSTEM_PROMPT,
                "temperature": 0.1,
            },
        )

        if not response.text:
            return {
                "generated_code": "",
                "execution_logs": "Error: Gemini returned empty response.",
                "status": "failed"
            }

        generated_code = response.text.strip()
        # Remove markdown code fences if LLM ignored instructions
        if generated_code.startswith("```python"):
            generated_code = generated_code[9:-3].strip()
        elif generated_code.startswith("```"):
            generated_code = generated_code[3:-3].strip()

        # 3. Execute in E2B Sandbox
        execution_logs = ""
        status = "success"
        
        try:
            # Note: Sandbox() for E2B might require E2B_API_KEY in env
            with Sandbox() as sandbox:
                print(f"Executing PoC in E2B Sandbox for Workspace {workspace_id}...")
                execution = sandbox.run_code(generated_code)
                
                # Capture logs
                stdout = execution.logs.stdout
                stderr = execution.logs.stderr
                
                execution_logs = ""
                if stdout:
                    execution_logs += "".join(stdout)
                if stderr:
                    execution_logs += "\nSTDERR:\n" + "".join(stderr)
                
                if execution.error:
                    execution_logs += f"\nEXECUTION ERROR: {execution.error.name}: {execution.error.value}\n{execution.error.traceback}"
                    status = "failed"

        except Exception as e:
            execution_logs = f"E2B Sandbox Error: {str(e)}"
            status = "failed"

        return {
            "generated_code": generated_code,
            "execution_logs": execution_logs,
            "status": status
        }

    except Exception as exc:
        return {
            "generated_code": "",
            "execution_logs": f"Builder Agent Error: {str(exc)}",
            "status": "failed"
        }
