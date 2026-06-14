"""
sandbox_adaptor.py
─────────────────────────────────────────────────────────────────────────────
Refines production-ready code for browser-based sandbox visualization.
"""

import json
import logging
import os
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field
from google import genai
from core.llm_utils import generate_content_with_retry


# Set up logging
logger = logging.getLogger(__name__)

class SandboxAdaptorResult(BaseModel):
    files: Dict[str, str] = Field(description="The adapted file map optimized for the browser sandbox")
    logs: str = Field(description="Reasoning/Logs of what was adapted (polyfills added, env vars adjusted)")
    status: str = Field(description="Success/Failure of the adaptation")

_SANDBOX_ADAPTOR_SYSTEM_PROMPT = (
    "You are a Senior DevOps & Compatibility Engineer specialization in Browser-based Sandboxes (e.g., CodeSandbox, StackBlitz, E2B).\n\n"
    "YOUR MISSION:\n"
    "Take enterprise-grade, production-ready code (Next.js/FastAPI) and ADAPT it to run flawlessly in a restricted browser-based sandbox.\n\n"
    "ADAPTATION RULES:\n"
    "1. POLYFILLS: Identify Node.js specific modules (fs, path, os, child_process) and replace them with browser-safe mocks or polyfills if they are non-critical. If critical, wrap them in try/catch to prevent the app from crashing.\n"
    "2. ENVIRONMENT: Adjust .env files or hardcoded URLs to point to 'http://localhost:8000' or internal sandbox networking. Set NODE_ENV to 'development'.\n"
    "3. ROUTING: Ensure absolute path imports (e.g., @/components) are handled or flattened if the sandbox environment is flat.\n"
    "4. FRONTEND PREVIEW: For Next.js, ensure the entry point (layout.tsx/page.tsx) is clean and doesn't rely on server-only features that might break the preview-iframe.\n\n"
    "OUTPUT PROTOCOL:\n"
    "- Return RAW JSON ONLY. No markdown, no wrappers.\n"
    "- Files: Return the COMPLETE set of modified files in the 'files' dictionary.\n"
    "- Logs: Provide a concise list of changes (e.g., 'Polyfilled fs in utils.ts', 'Updated NEXT_PUBLIC_API_URL')."
)

async def run_sandbox_adaptor(files: Dict[str, str], ui_ux_design: Optional[Dict[str, Any]] = None) -> SandboxAdaptorResult:
    """
    Invokes Gemini to adapt the codebase for the sandbox environment.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        logger.error("GEMINI_API_KEY not found in environment")
        raise ValueError("Configuration Error: API Key missing")

    client = genai.Client(api_key=api_key)
    
    # Pre-process files to show only keys if too large? No, we need content.
    # We'll send the files as a JSON string in the prompt.
    
    prompt = (
        "CODEBASE TO ADAPT:\n"
        f"{json.dumps(files)}\n\n"
        "UI/UX CONTEXT:\n"
        f"{json.dumps(ui_ux_design) if ui_ux_design else 'Standard Obsidian Glass'}\n\n"
        "Perform the Sandbox Adaptation now."
    )

    try:
        response = await generate_content_with_retry(client,
            model="gemini-2.5-flash",
            contents=prompt,
            config={
                "system_instruction": _SANDBOX_ADAPTOR_SYSTEM_PROMPT,
                "response_mime_type": "application/json",
                "temperature": 0.2,
            },
        )

        if not response.text:
            logger.error("Gemini returned empty text locally")
            raise ValueError("Upstream AI Error: Empty Response")

        text = response.text.strip()
        # Clean up any potential markdown wrappers
        if text.startswith("```"):
            text = text.split("\n", 1)[-1]
            if text.endswith("```"):
                text = text.rsplit("```", 1)[0]
        text = text.strip()

        parsed_data = json.loads(text)
        
        # Validation of the structure
        if "files" not in parsed_data:
             # If AI returned just a map of files, wrap it
             if isinstance(parsed_data, dict) and all(isinstance(v, str) for v in parsed_data.values()):
                 parsed_data = {"files": parsed_data, "logs": "Auto-wrapped by adaptor service.", "status": "success"}

        return SandboxAdaptorResult.model_validate(parsed_data)

    except Exception as e:
        logger.error(f"Sandbox Adaptor Execution Failure: {str(e)}")
        # Return the original files if adaptation fails as a fallback
        return SandboxAdaptorResult(
            files=files,
            logs=f"Adaptation failed: {str(e)}. Falling back to raw files.",
            status="failed"
        )
