import os
from typing import Dict, Any
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv

from services.market_researcher import MarketResearchResult

load_dotenv()

# ─── Prompt & Persona ────────────────────────────────────────────────────────

_SYSTEM_PROMPT = (
    "You are an expert startup founder and seasoned entrepreneur. You have an original idea, "
    "its current market research, and a brutal critique from a top-tier Venture Capitalist (Bear Case & Critical Questions). "
    "Your objective is to PIVOT the original business model to directly solve the VC's concerns. "
    "You must change the target niche, the pricing model, the technical approach, or the product scope as necessary "
    "to create a much more viable, highly-defensible, and fundable startup concept.\n\n"
    "CRITICAL RULES:\n"
    "- You MUST provide a highly detailed, comprehensive Market Research analysis.\n"
    "- You MUST completely fill out EVERY field in the requested MarketResearchResult JSON schema.\n"
    "- You MUST include realistic numerical values (0-100) for pain_score, saturation_score, technical_score, and monetization_score.\n"
    "- You MUST provide detailed viability_notes (at least 2-3 sentences) explaining the rationale behind the scores and the pivot.\n"
    "- DO NOT be concise. We need deep insights to justify the new direction.\n\n"
    "Output EXCLUSIVELY in the requested structured JSON format, acting as the new Market Research for this pivoted idea. "
    "COMPLETE THE ENTIRE JSON SCHEMA — do not stop early."
)

_HUMAN_MESSAGE = (
    "Original Idea:\n{raw_idea}\n\n"
    "Original Market Research Context:\n{market_research}\n\n"
    "The VC's Critique:\n{vc_analysis}\n\n"
    "Perform the full VC-driven pivot with high depth and complete schema fulfillment."
)


# ─── Service Function ────────────────────────────────────────────────────────

async def run_vc_pivot(raw_idea: str, market_research: Dict[str, Any], vc_analysis: Dict[str, Any]) -> dict:
    """
    Executes the VC Pivot AI logic using Gemini 2.5 Flash.
    Returns the new MarketResearch payload.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable not set.")

    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        temperature=0.4,
        max_output_tokens=8192,
        api_key=api_key,
    )

    structured_llm = llm.with_structured_output(MarketResearchResult)

    prompt = ChatPromptTemplate.from_messages([
        ("system", _SYSTEM_PROMPT),
        ("human", _HUMAN_MESSAGE)
    ])

    chain = prompt | structured_llm

    result: MarketResearchResult = await chain.ainvoke({
        "raw_idea": raw_idea,
        "market_research": market_research,
        "vc_analysis": vc_analysis
    })

    # Task 2 Fix: Enforce fallback integers for scores if the LLM omits them or returns nulls.
    market_research_dict = result.model_dump()
    
    if "viability_scoring" not in market_research_dict or not market_research_dict["viability_scoring"]:
        market_research_dict["viability_scoring"] = {}
        
    for key in ["pain_score", "saturation_score", "technical_score", "monetization_score"]:
        if market_research_dict["viability_scoring"].get(key) is None:
            market_research_dict["viability_scoring"][key] = 20 # Realistic fallback
    
    return market_research_dict
