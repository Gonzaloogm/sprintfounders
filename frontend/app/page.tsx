'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  Users,
  TrendingUp,
  Swords,
  Lightbulb,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Competitor {
  name: string;
  weakness: string;
}

interface MarketResearchResult {
  icp: string;
  market_size_estimation: string;
  competitors: Competitor[];
  strategic_differentiators: string[];
}

/** Shape returned by POST /api/v1/research after the Supabase insert */
interface WorkspaceResponse {
  workspace_id: string;
  created_at: string;
  result: MarketResearchResult;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Home() {
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WorkspaceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!idea.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raw_idea: idea }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail ?? 'Something went wrong.');
      }

      const data: WorkspaceResponse = await res.json();
      if (!data?.result) throw new Error('Unexpected response shape from the server.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error.');
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError(null);
    setIdea('');
  }

  return (
    <main className="relative min-h-screen bg-zinc-950 px-6 py-16 text-zinc-100">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="h-[700px] w-[700px] rounded-full bg-indigo-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12 flex flex-col items-center gap-4 text-center">
          <div className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-1.5 text-xs font-medium tracking-widest text-zinc-400 uppercase">
            Beta privada
          </div>
          <h1 className="bg-gradient-to-br from-white via-zinc-200 to-zinc-500 bg-clip-text text-6xl font-bold tracking-tight text-transparent sm:text-7xl">
            SprintFounders
          </h1>
          <p className="max-w-sm text-lg text-zinc-400">Tu Equipo Fundador Artificial</p>
        </div>

        {/* ── INPUT PHASE ─────────────────────────────────────────────────── */}
        {!result && !loading && (
          <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4">
            <div className="w-full max-w-2xl">
              <Textarea
                id="idea-input"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Describe your startup idea (e.g., An Uber for dog walkers)..."
                rows={4}
                className="resize-none rounded-xl border-zinc-700 bg-zinc-900 text-base text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-all"
              />
            </div>

            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

            <Button
              type="submit"
              disabled={!idea.trim()}
              size="lg"
              className="gap-2 bg-indigo-600 px-10 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 active:scale-95 transition-all duration-150 disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" />
              Analyze with AI
            </Button>
          </form>
        )}

        {/* ── LOADING PHASE ───────────────────────────────────────────────── */}
        {loading && (
          <div className="flex flex-col items-center gap-5 py-20">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-indigo-600/20 blur-xl" />
              <Loader2 className="relative h-12 w-12 animate-spin text-indigo-400" />
            </div>
            <p className="text-zinc-400 text-sm tracking-wide animate-pulse">
              Gemini is analyzing the market…
            </p>
          </div>
        )}

        {/* ── RESULTS PHASE ───────────────────────────────────────────────── */}
        {result && (
          <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Idea recap + reset */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">
                  Analysis for
                </p>
                <p className="text-zinc-300 font-medium">"{idea}"</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="gap-2 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                New idea
              </Button>
            </div>

            {/* ── Grid of cards ─────────────────────────────────────────── */}
            <div className="grid gap-5 md:grid-cols-2">

              {/* ICP */}
              <Card className="border-zinc-800 bg-zinc-900/60 backdrop-blur-sm shadow-xl">
                <CardHeader className="flex flex-row items-center gap-3 pb-3">
                  <div className="rounded-lg bg-indigo-600/20 p-2">
                    <Users className="h-5 w-5 text-indigo-400" />
                  </div>
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Ideal Customer Profile
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-zinc-200 leading-relaxed text-sm">{result.result?.icp}</p>
                </CardContent>
              </Card>

              {/* Market Size */}
              <Card className="border-zinc-800 bg-zinc-900/60 backdrop-blur-sm shadow-xl">
                <CardHeader className="flex flex-row items-center gap-3 pb-3">
                  <div className="rounded-lg bg-emerald-600/20 p-2">
                    <TrendingUp className="h-5 w-5 text-emerald-400" />
                  </div>
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Market Size
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-zinc-200 leading-relaxed text-sm">
                    {result.result?.market_size_estimation}
                  </p>
                </CardContent>
              </Card>

              {/* Competitors — full width */}
              <Card className="border-zinc-800 bg-zinc-900/60 backdrop-blur-sm shadow-xl md:col-span-2">
                <CardHeader className="flex flex-row items-center gap-3 pb-3">
                  <div className="rounded-lg bg-rose-600/20 p-2">
                    <Swords className="h-5 w-5 text-rose-400" />
                  </div>
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Competitors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-4">
                    {(result.result?.competitors ?? []).map((c, i) => (
                      <li key={i} className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="border-rose-800 text-rose-300 text-xs"
                          >
                            {c.name}
                          </Badge>
                        </div>
                        <p className="text-zinc-400 text-sm leading-relaxed pl-1">
                          {c.weakness}
                        </p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Strategic Differentiators — full width */}
              <Card className="border-zinc-800 bg-zinc-900/60 backdrop-blur-sm shadow-xl md:col-span-2">
                <CardHeader className="flex flex-row items-center gap-3 pb-3">
                  <div className="rounded-lg bg-amber-600/20 p-2">
                    <Lightbulb className="h-5 w-5 text-amber-400" />
                  </div>
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Strategic Differentiators
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-3">
                    {(result.result?.strategic_differentiators ?? []).map((d, i) => (
                      <li key={i} className="flex gap-3 text-sm text-zinc-200 leading-relaxed">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-600/20 text-amber-400 text-xs font-bold">
                          {i + 1}
                        </span>
                        {d}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
