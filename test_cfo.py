import asyncio
from backend.services.cfo_agent import run_cfo

idea1 = "ComplyFlow: B2B tool for European freelancers to automate GDPR compliance."
market_research1 = {
    "icp": {
        "summary": "EU freelancers and microbusinesses with 1-5 employees."
    },
    "competitors": [
        {"name": "Manual Lawyers", "category": "Substitute", "weakness": "Expensive ($500/hr)"}
    ],
    "technical_barriers": {"Data Residency": "Must host in EU (AWS Frankfurt)"}
}

idea2 = "SolvAI: Customer support chatbot for Shopify merchants using Google Cloud."
market_research2 = {
    "icp": {
        "summary": "Mid-market Shopify store owners spending $2k/mo on support staff."
    },
    "competitors": [
        {"name": "Zendesk", "category": "Direct", "weakness": "Requires human agents, $100/seat"}
    ],
    "technical_barriers": {"Latency": "Requires Google Cloud low-latency inference"}
}

async def main():
    print("Testing Idea 1: ComplyFlow")
    r1 = await run_cfo(idea1, market_research1)
    print("SURVIVAL LEVERS:", r1.survival_levers)
    print("PRICING TIERS:", r1.pricing_tiers)
    if len(r1.twelve_month_projection) > 0:
        print("MONTH 1 PROJECTION:", r1.twelve_month_projection[0])
    
    print("\n----------------\nTesting Idea 2: SolvAI")
    r2 = await run_cfo(idea2, market_research2)
    print("SURVIVAL LEVERS:", r2.survival_levers)
    print("PRICING TIERS:", r2.pricing_tiers)
    if len(r2.twelve_month_projection) > 0:
        print("MONTH 1 PROJECTION:", r2.twelve_month_projection[0])

if __name__ == "__main__":
    asyncio.run(main())
