# 0002. Next.js frontend and FastAPI backend

Status: accepted · 2026-12-02

## Context
The critical code is the agent logic: prompts, output validation, retries and jobs. The team is strongest
in Python and has basic React.

## Decision
A Next.js (App Router, TypeScript) frontend and a FastAPI (Python) backend in the same repository, talking
over a small JSON API.

## Alternatives considered
- **Everything in Next.js/TypeScript:** one language and one deployment, but the hardest code would live
  in the weakest language.
- **Python only (server-rendered templates):** simpler, but a weaker frontend story for a portfolio.

## Consequences
- Agent logic is written, reviewed and debugged in Python, with Pydantic as the contract.
- Two apps to run and deploy; the API contract must be kept in sync (TypeScript types mirror the
  Pydantic schemas).
