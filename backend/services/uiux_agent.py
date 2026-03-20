"""
uiux_agent.py
─────────────────────────────────────────────────────────────────────────────
Generates a professional Design System for the startup idea.
"""

import json
import logging
from typing import Dict, Any, List, Optional
from google import genai
import os
from pydantic import BaseModel, Field

# Set up logging
logger = logging.getLogger(__name__)

class DesignSystemResult(BaseModel):
    theme_name: str
    concept: str = Field(description="The core design philosophy (e.g., 'Deep Obsidian Glass')")
    color_palette: Dict[str, str]
    typography: Dict[str, str]
    tailwind_tokens: Dict[str, Any] = Field(description="Structured dictionary containing sub-keys for colors, spacing, and fonts")
    component_specs: Dict[str, str] = Field(description="High-fidelity Tailwind utility strings for core components")
    layout_rules: Any = Field(description="Rules for grid and spacing density (string or object)")

_UIUX_SYSTEM_PROMPT = (
    "You are a High-End AI Interface Architect (Vercel/Linear style).\n\n"
    "STRICT REFACTOR PROTOCOL:\n"
    "- DO NOT invent custom CSS classes (e.g., NO 'obsidian-card', NO 'glass-button'). This causes build errors.\n"
    "- You MUST return raw, standard Tailwind utility strings only.\n\n"
    "VISUAL EXAMPLES:\n"
    "- Cards: 'bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl'\n"
    "- Buttons: 'bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 border border-indigo-500/20 transition-all'\n\n"
    "TYPOGRAPHY:\n"
    "- Headings: Inter (Weight: 800, Tracking: -0.04em).\n"
    "- Numerical Data/Scores: Geist Mono.\n\n"
    "SCHEMA REQUIREMENTS:\n"
    "1. concept: The core philosophy grounded in visual reasoning.\n"
    "2. theme_name: A professional name for this design scheme.\n"
    "3. color_palette: A dictionary of core brand colors (hex/rgba).\n"
    "4. typography: Specifically define 'headings' as Inter and 'body' as a matched font.\n"
    "5. tailwind_tokens: MUST be a structured dictionary containing sub-keys for 'colors', 'spacing', and 'fonts'.\n"
    "6. component_specs: A dictionary of high-fidelity Tailwind utility strings for core UI elements (card, primary_button, secondary_button, input, etc.).\n"
    "7. layout_rules: Rules for grid and spacing density (can be a string or structured object).\n\n"
    "CRITICAL RESPONSE FORMAT:\n"
    "- Return a FLAT JSON object ONLY.\n"
    "- DO NOT use markdown code blocks (no ```json ... ```).\n"
    "- DO NOT use any parent wrapper key like 'design_system'.\n"
    "- Ensure theme_name and typography are strings, but tailwind_tokens MUST be a structured dictionary.\n"
    "- Failure to return a raw JSON string will result in a system crash."
)

async def run_uiux_agent(raw_idea: str, market_research: Dict[str, Any]) -> DesignSystemResult:
    """
    Invokes Gemini to generate a high-end technical design system.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        logger.error("GEMINI_API_KEY not found in environment")
        raise ValueError("Configuration Error: API Key missing")

    client = genai.Client(api_key=api_key)
    
    # Context Injection
    icp = market_research.get('icp', 'N/A')
    differentiators = market_research.get('strategic_differentiators', [])
    
    prompt = (
        f"STARTUP PRODUCT: {raw_idea}\n\n"
        f"CORE ICP: {icp}\n"
        f"STRATEGIC DIFFERENTIATORS: {', '.join(differentiators)}\n\n"
        "Generate the Obsidian Glass Design Specification now."
    )

    try:
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
            config={
                "system_instruction": _UIUX_SYSTEM_PROMPT,
                "response_mime_type": "application/json",
                "temperature": 0.4,
            },
        )

        if not response.text:
            logger.error("Gemini returned empty text locally")
            raise ValueError("Upstream AI Error: Empty Response")

        # Bulletproof Unwrapping
        text = response.text.strip()
        # Remove markdown code blocks if the model ignored system instruction
        if text.startswith("```"):
            text = text.split("\n", 1)[-1]
            if text.endswith("```"):
                text = text.rsplit("```", 1)[0]
        text = text.strip()

        parsed_data = json.loads(text)
        
        # Handle wrapped responses
        if isinstance(parsed_data, dict):
            # Check for common wrapper keys
            if "design_system" in parsed_data:
                parsed_data = parsed_data["design_system"]
            elif "design_results" in parsed_data:
                parsed_data = parsed_data["design_results"]
            elif "result" in parsed_data:
                parsed_data = parsed_data["result"]

        return DesignSystemResult.model_validate(parsed_data)

    except Exception as e:
        logger.error(f"UI/UX Agent Execution Failure: {str(e)}")
        # Provide a fail-safe empty/default model if technically viable, 
        # but here we raise to let the service layer handle user notification.
        raise ValueError(f"Technical Audit Failed: {str(e)}")
