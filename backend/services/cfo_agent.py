"""
cfo_agent.py
─────────────────────────────────────────────────────────────────────────────
AI Agent that acts as a SaaS CFO. It runs after Market Research to generate
a strict financial model and pricing strategy.
"""

from __future__ import annotations

import os
import json
from dotenv import load_dotenv
from google import genai
from pydantic import BaseModel

load_dotenv()


# ─── Output Schema ────────────────────────────────────────────────────────────

class PricingTier(BaseModel):
    tier_name: str
    monthly_price: int
    key_features: list[str]

class CostEstimates(BaseModel):
    fixed_costs_monthly: int
    variable_costs_per_user: int

class BreakEvenMetrics(BaseModel):
    target_mrr: int
    customers_needed: int

class UnitEconomics(BaseModel):
    estimated_cac: int
    estimated_ltv: int

class FundingRequirements(BaseModel):
    recommended_seed_round: int
    runway_months: int

class MonthlyProjection(BaseModel):
    month: int
    projected_revenue: int
    projected_expenses: int

class FinancialModel(BaseModel):
    """
    Structured deliverable produced by the Virtual CFO Agent.
    """
    pricing_tiers: list[PricingTier]
    cost_estimates: CostEstimates
    break_even_metrics: BreakEvenMetrics
    unit_economics: UnitEconomics
    funding_requirements: FundingRequirements
    twelve_month_projection: list[MonthlyProjection]
    five_year_projection: list[MonthlyProjection]
    burn_rate_analysis: str
    detailed_break_even: str
    cfo_summary: str


# ─── System Prompt ────────────────────────────────────────────────────────────

_SYSTEM_PROMPT = (
    "You are the pragmatic, highly analytical Chief Financial Officer (CFO) of a B2B or B2C SaaS startup. "
    "Your objective is to read a raw startup idea and its validated market research, and generate a strict, "
    "comprehensive financial model and pricing strategy. "
    "\n\nCRITICAL: You MUST adopt a pre-seed, Bootstrapped, Lean Startup financial philosophy.\n"
    "1. Fixed Costs: Month 1 fixed costs must be extremely low (e.g., under $5,000/month). Assume the founders are building the MVP themselves (no massive payroll) and using cloud credits.\n"
    "2. Hiring: Do NOT hire large teams in Year 1. Scale expenses slowly and proportionally to revenue growth.\n"
    "3. Marketing: Assume founder-led sales and organic growth initially. Do not allocate massive marketing budgets until the later months when MRR justifies it.\n"
    "4. Runway: The goal is survival and reaching break-even with minimal initial capital (e.g., a $150k - $500k seed round, not $3M+ unless absolutely required by the industry).\n\n"
    "INSTRUCTIONS:\n"
    "1. For `pricing_tiers`: Define 2 to 3 realistic pricing tiers (e.g., Starter, Pro, Enterprise). Set a sensible monthly_price in whole numbers representing dollars (no decimal cents). Define up to 3-5 key_features for each tier.\n"
    "2. For `cost_estimates`: Estimate the realistic fixed_costs_monthly and variable_costs_per_user based on the constraints above.\n"
    "3. For `break_even_metrics`: Calculate a target_mrr to realistically cover costs and start showing profit, and the customers_needed to reach that MRR based on your pricing tiers.\n"
    "4. For `unit_economics`: Estimate Customer Acquisition Cost (estimated_cac) and Lifetime Value (estimated_ltv) realistically based on the market niche and lean marketing strategy.\n"
    "5. For `funding_requirements`: Recommend a realistic recommended_seed_round amount (typically $150k-$500k) to get the startup off the ground, and estimate how many runway_months that provides given the fixed costs.\n"
    "6. For `twelve_month_projection`: Generate a realistic 12-month projection (month 1 to 12) showing increasing projected_revenue as customers are acquired, and projected_expenses (fixed + variable) scaled slowly.\n"
    "7. For `five_year_projection`: Generate a highly detailed 5-year projection (using months 12, 24, 36, 48, 60 as data points) to show long-term scaling and realistic growth plateaus.\n"
    "8. For `burn_rate_analysis`: Provide a comprehensive, multi-paragraph analysis of the initial cash burn vs revenue growth. Identify the 'Death Valley' period, expected date of cash-flow positivity, and specific strategies to minimize cash bleed.\n"
    "9. For `detailed_break_even`: Provide a deep-dive, highly detailed rationale into exactly when and how the break-even point is reached, accounting for CAC payback periods, churn rates, and expansion revenue.\n"
    "10. For `cfo_summary`: Write a crisp, 2-sentence financial verdict on the viability of this model and the key revenue driver.\n"
    "Output EXCLUSIVELY in the requested structured JSON format."
)


# ─── Agent Function ───────────────────────────────────────────────────────────

import asyncio

async def run_cfo(raw_idea: str, market_research: dict) -> FinancialModel:
    """
    Analyze a raw idea and market research to define the financial model.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    context = (
        f"Raw Idea:\n{raw_idea}\n\n"
        f"Market Research:\n{json.dumps(market_research, indent=2)}\n"
    )

    try:
        response = await asyncio.wait_for(
            client.aio.models.generate_content(
                model="gemini-2.5-flash",
                contents=context,
                config={
                    "system_instruction": _SYSTEM_PROMPT,
                    "response_mime_type": "application/json",
                    "response_json_schema": FinancialModel.model_json_schema(),
                    "temperature": 0.1,
                },
            ),
            timeout=120.0,
        )
    except asyncio.TimeoutError:
        raise ValueError("CFO Agent timed out after 120 seconds. Please retry.")

    if not response.text:
        raise ValueError("Gemini returned an empty response for CFO agent.")

    return FinancialModel.model_validate_json(response.text)
