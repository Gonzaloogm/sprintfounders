"""
orchestrator.py
─────────────────────────────────────────────────────────────────────────────
LangGraph StateGraph that orchestrates the full sprint pipeline:
    START → market_researcher → product_architect → END

Each node reads from / writes to the shared AgentState and persists
intermediate results to Supabase asynchronously.
"""

from __future__ import annotations

from langgraph.graph import StateGraph, START, END

from services.state import AgentState
from services.market_researcher import market_researcher_node
from services.product_architect import product_architect_node


# ─── Build the Graph ──────────────────────────────────────────────────────────

def _build_graph() -> StateGraph:
    graph = StateGraph(AgentState)

    # Add nodes
    graph.add_node("market_researcher", market_researcher_node)
    graph.add_node("product_architect", product_architect_node)

    # Define edges: START → market_researcher → product_architect → END
    graph.add_edge(START, "market_researcher")
    graph.add_edge("market_researcher", "product_architect")
    graph.add_edge("product_architect", END)

    return graph


# Compiled graph singleton — import this to invoke the pipeline
sprint_graph = _build_graph().compile()


# ─── Runner ───────────────────────────────────────────────────────────────────

async def run_sprint_graph(workspace_id: str, raw_idea: str, current_name: str | None = None) -> dict:
    """
    Execute the full sprint pipeline for a workspace.

    Args:
        workspace_id: UUID of the workspace row in Supabase.
        raw_idea: The raw startup idea text from the user.
        current_name: The current project name (may be None or default).

    Returns:
        The final AgentState dict with all fields populated.
    """
    initial_state: AgentState = {
        "workspace_id": workspace_id,
        "raw_idea": raw_idea,
        "name": current_name,
        "market_research": None,
        "product_architecture": None,
        "errors": [],
    }

    # LangGraph's ainvoke runs the full graph asynchronously
    final_state = await sprint_graph.ainvoke(initial_state)
    return final_state
