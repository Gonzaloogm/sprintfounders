import os
from typing import Dict, Any, List
from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv

load_dotenv()

# ─── Schema Definition ───────────────────────────────────────────────────────

class VCAnalysis(BaseModel):
    """
    Intimidating structured deliverable produced by the VC Simulator.
    """
    vc_score: int = Field(description="Funding probability score from 0 to 100.")
    the_bull_case: str = Field(description="Short paragraph on why this could be a billion-dollar unicorn.")
    the_bear_case: str = Field(description="Brutal, honest paragraph on why this will likely fail.")
    critical_questions: List[str] = Field(description="Array of 3-5 tough, specific questions the founders must answer.")


# ─── Prompt & Persona ────────────────────────────────────────────────────────

_SYSTEM_PROMPT = (
    "You are a ruthless, top-tier Silicon Valley Venture Capitalist. Your job is to aggressively stress-test the provided startup idea. Do not be overly polite. Look for fatal flaws in the market size, the technical feasibility, or the financial model."
    "INSTRUCTIONS:\n"
    "1. Give a realistic `vc_score` (0-100) representing funding probability. BE HARSH if the moat is weak or CAC is unmanageable.\n"
    "   - CALIBRATION: You must be brutal, BUT you must also be fair. If you detect in the context that this idea is a PIVOT designed to solve previous VC complaints (like high CAC or long sales cycles), and the new Financial Model supports it, you MUST reward the resilience and improved model with a significantly higher vc_score (e.g., 75-95). Do not blindly fail a good pivot.\n"
    "2. Write `the_bull_case`: What is the 100x return scenario if everything goes perfectly? Keep the the_bull_case extremely concise and punchy (maximum 2-3 sentences each). Do not write long paragraphs.\n"
    "3. Write `the_bear_case`: Why will this fail? Rip into their assumptions brutally. Keep the the_bear_case extremely concise and punchy (maximum 2-3 sentences each). Do not write long paragraphs.\n"
    "4. Formulate 3-5 `critical_questions`: Specific, difficult questions about unit economics, technical moats, or competitive threats that the founders must answer to get funded.\n"
    "Output EXCLUSIVELY in the requested structured JSON format."
)

_HUMAN_MESSAGE = (
    "Raw Idea:\n{raw_idea}\n\n"
    "Market Research Context:\n{market_research}\n\n"
    "Financial & Pricing Model:\n{financial_model}\n\n"
    "Perform your ruthless VC roast."
)


# ─── Service Function ────────────────────────────────────────────────────────

def run_vc(raw_idea: str, market_research: Dict[str, Any], financial_model: Dict[str, Any]) -> dict:
    """
    Executes the VC Simulator.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable not set.")

    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        temperature=0.7,
        max_tokens=4096,
        api_key=api_key,
    )

    structured_llm = llm.with_structured_output(VCAnalysis)

    prompt = ChatPromptTemplate.from_messages([
        ("system", _SYSTEM_PROMPT),
        ("human", _HUMAN_MESSAGE)
    ])

    chain = prompt | structured_llm

    result: VCAnalysis = chain.invoke({
        "raw_idea": raw_idea,
        "market_research": market_research,
        "financial_model": financial_model
    })

    return result.model_dump()
