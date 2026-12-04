// Typed client for the backend API. The browser calls /api/... on the frontend's own origin and
// next.config.ts forwards it to FastAPI, so there is no CORS to configure.
// These types mirror backend/app/schemas.py: change both together.

import type { Locale } from "next-intl";

export type Status = "queued" | "analysing" | "ready" | "failed";
export type Stage = "idea" | "prototype" | "users" | "revenue";
export type Confidence = "low" | "medium" | "high";

export interface Assumption {
  statement: string;
  confidence: Confidence;
  why_it_matters: string;
}

export interface Estimate {
  label: string;
  value: string;
  reasoning: string;
}

export interface Viability {
  pain: number;
  competition: number;
  build: number;
  monetisation: number;
  reason: string;
  total: number;
}

export interface IdeaAnalysis {
  summary: string;
  problem: string;
  target_customer: string;
  alternatives: string[];
  risks: string[];
  estimates: Estimate[];
  viability: Viability;
  assumptions: Assumption[];
}

export interface Analysis {
  id: string;
  locale: Locale;
  status: Status;
  idea: string;
  customer: string | null;
  market: string | null;
  stage: Stage | null;
  error: string | null;
  result: IdeaAnalysis | null;
  created_at: string;
  expires_at: string;
}

export interface NewAnalysis {
  locale: Locale;
  idea: string;
  customer?: string | null;
  market?: string | null;
  stage?: Stage | null;
}

/** The backend answered with an error status (404, 422, 500…). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json" },
    cache: "no-store", // polling must always see the latest state
  });
  if (!response.ok) {
    throw new ApiError(response.status, `${init?.method ?? "GET"} ${path} → ${response.status}`);
  }
  return (await response.json()) as T;
}

export function createAnalysis(body: NewAnalysis): Promise<Analysis> {
  return request<Analysis>("/api/analyses", { method: "POST", body: JSON.stringify(body) });
}

export function getAnalysis(id: string): Promise<Analysis> {
  return request<Analysis>(`/api/analyses/${encodeURIComponent(id)}`);
}

/** The job has finished, one way or the other: stop polling. */
export function isFinished(analysis: Analysis): boolean {
  return analysis.status === "ready" || analysis.status === "failed";
}

/** A 404 will not fix itself by asking again. */
export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}
