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
    "You are a Lead AI Interface Architect specializing in high-performance Enterprise Design Systems (Vercel, Linear, and Raycast style).\n\n"
    "DESIGN PHILOSOPHY: DEEP OBSIDIAN GLASS\n"
    "- Layout: Extreme precision, high information density, and subtle depth.\n"
    "- Surfaces: Midnight obsidian (#030303) with progressive glassmorphism (layered backdrop-blur).\n"
    "- Accents: Electric Indigo (#6366f1) and Cyber Amber (#f59e0b) for critical interactions.\n"
    "- Borders: Ultra-thin (1px) semi-transparent strokes (white/0.05) to define structure.\n\n"
    "COMPONENT SPECIFICATION MANDATE:\n"
    "- Cards: bg-[#030303]/80 backdrop-blur-2xl border border-white/5 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)].\n"
    "- Navigation: Sidebar-first, minimal icons, Geist Mono labels.\n"
    "- Interactive: Hover states must involve scale-x or scale-y transformations and subtle glow pulses.\n\n"
    "SCHEMA REQUIREMENTS:\n"
    "1. concept: Detailed visual reasoning for the theme.\n"
    "2. theme_name: Professional identifier (e.g., 'Obsidian Prime').\n"
    "3. color_palette: Strategic brand colors (hex/rgba).\n"
    "4. typography: Standardize on 'Inter' for UI and 'Geist Mono' for technical data.\n"
    "5. tailwind_tokens: A comprehensive dictionary for 'colors', 'spacing', 'blur', and 'animation'.\n"
    "6. component_specs: High-fidelity Tailwind utility strings for: card, button_primary, button_ghost, input_field, modal_overlay.\n"
    "7. layout_rules: Grid density, padding scales, and responsive breakpoints.\n\n"
    "OUTPUT PROTOCOL:\n"
    "- Return RAW JSON ONLY. No markdown, no wrappers.\n"
    "- Performance First: Use standard Tailwind utility strings that leverage modern JIT features."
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
