# 0008. No web search in V1

Status: accepted · 2026-12-02

## Context
Real competitors with links would add credibility, but grounding with Google Search is not available on
the Gemini free tier for current models (checked on the official pricing page, 2026-12-02).

## Decision
V1 does not search the web. The first step is called "idea analysis", not "market research", and every
figure not given by the user is labelled "Estimated" with its reasoning.

## Alternatives considered
- **Paid grounding:** outside the budget.
- **Calling a search API directly:** more moving parts and quotas for a V1.

## Consequences
- The app does not promise sources it does not have.
- Web search with sources is on the V2 list.
