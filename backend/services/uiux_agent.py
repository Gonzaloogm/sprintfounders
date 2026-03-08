"""
uiux_agent.py
─────────────────────────────────────────────────────────────────────────────
Generates a professional Design System for the startup idea.
"""

import json
from typing import Dict, Any
from google import genai
import os
from pydantic import BaseModel

class DesignSystemResult(BaseModel):
    theme_name: str
    color_palette: Dict[str, str]
    typography: Dict[str, str]
    component_style: Dict[str, str]
    layout_rules: str

_UIUX_SYSTEM_PROMPT = (
    "You are an elite Silicon Valley UI/UX Designer specialized in modern SaaS and consumer apps. "
    "Your goal is to create a comprehensive, premium Design System for a startup idea.\n\n"
    "REQUIREMENTS:\n"
    "1. theme_name: A descriptive, cool name for the design vibe.\n"
    "2. color_palette: Provide hex codes for 'primary', 'secondary', 'background', 'surface', 'text', 'accent', 'error', 'success'.\n"
    "3. typography: Recommended Google Fonts for 'headings' and 'body'.\n"
    "4. component_style: Provide specific Tailwind CSS class strings for standard components:\n"
    "   - primary_button_classes\n"
    "   - secondary_button_classes\n"
    "   - card_classes\n"
    "   - input_classes\n"
    "   - header_font_classes\n"
    "   - body_font_classes\n"
    "5. layout_rules: A brief text (max 3 sentences) describing the spacing, border-radius, and overall aesthetic vibe.\n\n"
    "CRITICAL: Return a FLAT JSON object. DO NOT wrap your response in a parent key like 'design_system'.\n"
    "Return ONLY valid JSON."
)

async def run_uiux_agent(raw_idea: str, market_research: Dict[str, Any]) -> DesignSystemResult:
    """
    Invokes Gemini to generate a design system based on the product idea and target audience.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    prompt = (
        f"STARTUP IDEA: {raw_idea}\n\n"
        f"TARGET AUDIENCE / VIBE (from Market Research):\n"
        f"ICP: {market_research.get('icp', 'N/A')}\n"
        f"Strategic Differentiators: {', '.join(market_research.get('strategic_differentiators', []))}\n\n"
        "Generate the premium Design System JSON now."
    )

    response = await client.aio.models.generate_content(
        model="gemini-2.0-flash",
        contents=prompt,
        config={
            "system_instruction": _UIUX_SYSTEM_PROMPT,
            "response_mime_type": "application/json",
            "temperature": 0.7,
        },
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response for UI/UX Design.")

    # Clean potential markdown fencing
    text = response.text.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[-1]
        if text.endswith("```"):
            text = text.rsplit("```", 1)[0]
    text = text.strip()

    parsed_data = json.loads(text)
    # Robust unwrapping fallback
    if isinstance(parsed_data, dict) and "design_system" in parsed_data:
        parsed_data = parsed_data["design_system"]

    return DesignSystemResult.model_validate(parsed_data)
