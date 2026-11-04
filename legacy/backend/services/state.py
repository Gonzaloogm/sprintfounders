"""
state.py
─────────────────────────────────────────────────────────────────────────────
Defines the shared AgentState that flows through the LangGraph StateGraph.
All nodes read from and write to this state dict.
"""

from __future__ import annotations
from typing import TypedDict, Optional


class AgentState(TypedDict, total=False):
    """Shared state flowing through the LangGraph sprint pipeline."""

    workspace_id: str
    raw_idea: str
    name: Optional[str]
    market_research: Optional[dict]
    product_architecture: Optional[dict]
    errors: list[str]
