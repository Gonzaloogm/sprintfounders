"use client";

import { useRouter } from 'next/navigation';
import ObsidianCard from '@/components/ui/ObsidianCard';
import ObsidianButton from '@/components/ui/ObsidianButton';
import { Layers, Zap, Shield, Rocket } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  return (
    <main className="min-h-screen p-12 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.05)_0%,transparent_50%)]" />
      
      <div className="max-w-5xl w-full space-y-12 text-center">
        <header className="space-y-4">
          <h1 className="text-6xl font-black uppercase tracking-tighter text-white">
            SprintFounders
          </h1>
          <p className="text-slate-400 font-mono tracking-widest uppercase text-xs">Architectural Sovereign • Builder 2.0 Protocol</p>
        </header>

        <ObsidianCard className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12">
          <div className="space-y-4 bg-white/[0.01] p-6 rounded-xl border border-white/5">
            <Zap className="size-8 text-amber-500 mx-auto" />
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Resilient Core</h3>
            <p className="text-slate-500 text-xs leading-relaxed">FastAPI backend with structured logging and DDD architecture.</p>
          </div>
          <div className="space-y-4 bg-white/[0.01] p-6 rounded-xl border border-white/5">
            <Layers className="size-8 text-indigo-400 mx-auto" />
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Obsidian UI</h3>
            <p className="text-slate-500 text-xs leading-relaxed">Glassmorphism design system with high-fidelity React components.</p>
          </div>
          <div className="space-y-4 bg-white/[0.01] p-6 rounded-xl border border-white/5">
            <Shield className="size-8 text-emerald-400 mx-auto" />
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Secure Infra</h3>
            <p className="text-slate-500 text-xs leading-relaxed">Dockerized multi-stage orchestration with PostgreSQL & Redis.</p>
          </div>
        </ObsidianCard>

        <div className="flex gap-4 justify-center">
          <ObsidianButton variant="primary" size="lg" className="cursor-pointer" onClick={() => router.push('/dashboard')}>
            Launch New Workspace
            <Rocket className="size-4 inline ml-2" />
          </ObsidianButton>
          <ObsidianButton variant="secondary" size="lg" className="cursor-pointer" onClick={() => window.open('https://github.com/Gonzaloogm/sprintfounders', '_blank')}>
            System Documentation
          </ObsidianButton>
        </div>
      </div>
    </main>
  );
}
