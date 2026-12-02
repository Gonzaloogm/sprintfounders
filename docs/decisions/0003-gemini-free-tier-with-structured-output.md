# 0003. Gemini free tier with structured output behind one module

Status: accepted · 2026-12-02

## Context
The budget is zero. The app needs the AI to return data the UI can render (assumptions, rulings, scores),
not free text. Free-tier quotas are small and change over time.

## Decision
Use Gemini on the free tier through the official `google-genai` SDK, asking for structured output that
matches a Pydantic schema. Only `backend/app/llm.py` talks to Gemini. Model name and usage limits are
environment variables. A mock mode answers from recorded responses.

## Alternatives considered
- **LangChain / LangGraph:** extra layers the app does not need for two sequential agents.
- **Paid models:** better quality, but outside the budget.

## Consequences
- Output is validated before it is stored; invalid output is retried once and then fails visibly.
- On the free tier Google may use inputs to improve its products, so users see a notice before
  submitting.
- Changing model or provider touches one file; tests never call the real API.
