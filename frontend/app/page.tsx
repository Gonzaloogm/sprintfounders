"use client";

import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function Home() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col bg-background-dark font-sans selection:bg-indigo-500/30">

      {/* ── HEADER ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background-dark/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-indigo-600 p-1.5 shadow-lg shadow-indigo-600/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-100">
              Sprint<span className="text-indigo-400">Founders</span>
            </span>
          </div>
        </div>
      </header>

      {/* ── MAIN CONTENT ────────────────────────────────────────────────── */}
      <main className="flex flex-1 flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden">

        {/* Background Gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-600/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="z-10 w-full max-w-4xl space-y-12 text-center">

          {/* ── TITLE AREA ──────────────────────────────────────────────────── */}
          <div className="space-y-6 flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-sm font-medium text-indigo-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              Agent Engine v1.0 Online
            </div>

            <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl text-white">
              Sprint<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Founders</span>
            </h1>
            <p className="max-w-sm text-lg text-zinc-400">Tu Equipo Fundador Artificial</p>
          </div>

          {/* ── HERO PHASE ─────────────────────────────────────────────────── */}
          <div className="flex flex-col items-center gap-8 mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="max-w-xl text-center text-lg text-zinc-400">
              Welcome to the ultimate B2B testing grounds. Spin up a new AI-driven evaluation workspace instantly.
            </p>

            <Button
              onClick={handleSubmit}
              size="lg"
              className="gap-2 bg-indigo-600 px-10 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:bg-indigo-500 active:scale-95 transition-all duration-150 relative overflow-hidden group border border-indigo-500/50"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[150%] skew-x-[-20deg] group-hover:animate-[shimmer_1.5s_infinite]" />
              <Sparkles className="h-4 w-4 relative z-10" />
              <span className="relative z-10 font-semibold tracking-wide">Enter Dashboard</span>
            </Button>
          </div>

        </div>
      </main>
    </div>
  );
}
