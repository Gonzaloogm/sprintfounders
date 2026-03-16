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
    critical_questions: List[str] = Field(
        default=["What is the primary technical risk?", "How scalable is the current unit economics?", "What is the defensible moat?"],
        description="Array of Exactly 3 tough, specific questions the founders must answer."
    )
    the_bull_case: str = Field(description="Max 2 sentences on why this could be a unicorn.")
    the_bear_case: str = Field(description="Max 2 sentences on why this will fail.")
    exit_strategy_scenarios: str = Field(description="Analysis of potential M&A or IPO scenarios.")
    syndication_potential: str = Field(description="Evaluation of which other VCs would likely co-invest.")
    due_diligence_risks: str = Field(description="Analysis of red flags during a formal audit.")


# ─── Prompt & Persona ────────────────────────────────────────────────────────

_SYSTEM_PROMPT = (
    "You are a ruthless, top-tier Silicon Valley Venture Capitalist. Your job is to aggressively stress-test the provided startup idea. Do not be overly polite. Look for fatal flaws in the market size, the technical feasibility, or the financial model."
    "INSTRUCTIONS:\n"
    "1. Give a realistic `vc_score` (0-100) representing funding probability. BE HARSH if the moat is weak or CAC is unmanageable.\n"
    "   - CALIBRATION: You must be brutal, BUT you must also be fair. If you detect in the context that this idea is a PIVOT designed to solve previous VC complaints (like high CAC or long sales cycles), and the new Financial Model supports it, you MUST reward the resilience and improved model with a significantly higher vc_score (e.g., 75-95). Do not blindly fail a good pivot.\n"
    "2. Write `critical_questions`: Formulate EXACTLY 3 specific, difficult questions that the founders must answer. This array MUST be present.\n"
    "3. Write `the_bull_case`: What is the 100x return scenario? STRICT LIMIT: Max 2 sentences. Be punchy.\n"
    "4. Write `the_bear_case`: Why will this fail? STRICT LIMIT: Max 2 sentences. Be brutal.\n"
    "5. Write `exit_strategy_scenarios`: Provide a rigorous analysis of 2-3 realistic exit paths.\n"
    "6. Write `syndication_potential`: Who else joins the cap table? Mention specific types of investors.\n"
    "7. Write `due_diligence_risks`: Provide an analysis of due diligence risks. Identify 'skeletons in the closet'.\n"
    "Output EXCLUSIVELY in the requested structured JSON format, ensuring absolutely all keys are present."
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
