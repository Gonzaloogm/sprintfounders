# 0005. No accounts: unguessable links and usage limits

Status: accepted · 2026-12-02

## Context
Anyone looking at the portfolio should try the app in seconds. Without accounts, analyses still need to be
shared, and the free AI quota needs protection.

## Decision
No sign-up in V1. Each analysis has a random, unguessable public id used in its link. Usage is limited per
IP (stored only as a hash) and globally per day. When a limit is reached the user sees a complete example
analysis instead.

## Alternatives considered
- **Accounts from day one:** protects quota better but adds friction and a whole auth system before the
  core works.

## Consequences
- Anyone with the link can read an analysis, so users are told not to enter confidential information,
  can delete it, and it expires after 90 days.
- Accounts move to V2.
