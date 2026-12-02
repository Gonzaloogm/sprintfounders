# 0004. Background jobs with polling instead of streaming

Status: accepted · 2026-12-02

## Context
An analysis takes 20–40 seconds. The user must see progress and never an endless spinner. Free hosting can
drop long connections.

## Decision
Each analysis and each verdict is a job with a status column (`queued`, `analysing`, `ready`, `failed`).
The API returns immediately; the frontend asks for the status every 2 seconds.

## Alternatives considered
- **Server-Sent Events (streaming):** nicer live updates, but harder to debug and fragile on some hosts.
- **Synchronous request:** simplest, but times out on most free hosting.

## Consequences
- The state of every job is visible in the database, which makes debugging straightforward.
- Slightly more requests from the browser; negligible at this scale.
