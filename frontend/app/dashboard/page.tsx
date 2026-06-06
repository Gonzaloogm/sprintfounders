"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { format } from "date-fns";
import {
    Sparkles,
    Loader2,
    ArrowRight,
    Trash2,
    Layers,
    Rocket,
    CheckCircle2,
    Clock,
    LayoutDashboard,
    Plus,
    Search,
    BarChart3,
    TrendingUp,
    Compass,
    Palette,
    Cpu,
    Eye,
    ShieldCheck,
    AlertCircle,
    Activity
} from "lucide-react";
import ObsidianCard, {
    ObsidianCardHeader,
    ObsidianCardContent,
    ObsidianCardFooter
} from "@/components/ui/ObsidianCard";
import ObsidianButton from "@/components/ui/ObsidianButton";

interface Workspace {
    id: string;
    created_at: string;
    name?: string;
    raw_idea: string;
    current_phase?: string;
}

const PHASES = [
    "Market Research",
    "CFO Analysis",
    "VC Analysis",
    "Architect",
    "UI/UX",
    "Builder",
    "Visualizer"
];

const getPhaseIcon = (phase?: string) => {
    switch (phase) {
        case "Market Research": return <Search className="size-4" />;
        case "CFO Analysis": return <BarChart3 className="size-4" />;
        case "VC Analysis": return <TrendingUp className="size-4" />;
        case "Architect": return <Compass className="size-4" />;
        case "UI/UX": return <Palette className="size-4" />;
        case "Builder": return <Cpu className="size-4" />;
        case "Visualizer": return <Eye className="size-4" />;
        default: return <Sparkles className="size-4" />;
    }
};

export default function DashboardPage() {
    const router = useRouter();
    const { authHeaders, signOut, user } = useAuth();
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const API_BASE = "http://localhost:8000";

    useEffect(() => {
        if (!authHeaders?.Authorization) return;

        async function fetchWorkspaces() {
            try {
                const res = await fetch(`${API_BASE}/api/v1/workspaces`, {
                    headers: { "Accept": "application/json", ...authHeaders }
                });
                if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
                const data = await res.json();
                setWorkspaces(data || []);
                setError(null);
            } catch (err) {
                const message = err instanceof Error ? err.message : "Failed to load workspaces via Sovereign Uplink.";
                console.error("Error fetching workspaces:", err);
                setError(message);
            } finally {
                setIsLoading(false);
            }
        }
        fetchWorkspaces();
    }, [authHeaders]);

    const handleCreateSprint = async () => {
        setIsCreating(true);
        setError(null);
        try {
            const res = await fetch(`${API_BASE}/api/v1/workspaces`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify({ name: "Unnamed Project", raw_idea: null, current_phase: "RESEARCH" }),
            });
            if (!res.ok) throw new Error("Failed to create workspace.");
            const data = await res.json();
            router.push(`/workspace/${data.id}`);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Something went wrong.";
            setError(message);
            setIsCreating(false);
        }
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        if (deletingId) return;
        setDeletingId(id);
        try {
            const res = await fetch(`${API_BASE}/api/v1/workspaces/${id}`, {
                method: "DELETE",
                headers: { ...authHeaders },
            });
            if (!res.ok) throw new Error("Failed to delete.");
            setWorkspaces(prev => prev.filter(w => w.id !== id));
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to delete.";
            setError(message);
        } finally {
            setDeletingId(null);
        }
    };

    const getProgress = (phase?: string) => {
        if (!phase) return 10;
        const p = phase.toLowerCase();
        if (p.includes("builder") || p.includes("visualizer") || p.includes("ui/ux") || p.includes("architect") || p.includes("phase 4")) return 100;
        if (p.includes("vc") || p.includes("phase 3")) return 75;
        if (p.includes("cfo") || p.includes("financial") || p.includes("phase 2")) return 50;
        if (p.includes("research") || p.includes("market") || p.includes("phase 1")) return 25;
        return 10;
    };

    const calculateSprintScore = (ws: any) => {
        if (ws.vc_analysis?.vc_score != null) return ws.vc_analysis.vc_score;
        if (ws.market_research?.viability_scoring) {
            const vs = ws.market_research.viability_scoring;
            return (vs.pain_score || 0) + (vs.saturation_score || 0) + (vs.technical_score || 0) + (vs.monetization_score || 0);
        }
        return null;
    };

    return (
        <main className="min-h-screen bg-[#030303] flex flex-col items-center">
            {/* Enterprise Header */}
            <header className="w-full h-16 flex justify-between items-center px-8 border-b border-white/5 bg-white/[0.02] backdrop-blur-xl sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <div className="size-9 rounded-xl bg-primary-brand/10 flex items-center justify-center border border-white/10 shadow-[0_0_20px_rgba(99,102,241,0.1)]">
                        <Rocket className="size-5 text-primary-brand" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black tracking-tight text-white uppercase italic leading-none">SprintFounders</h1>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    {/* Status Indicator */}
                    <div className="flex items-center gap-6">
                    </div>

                    <div className="h-4 w-px bg-white/10" />

                    <button onClick={() => router.push('/dashboard')} className="text-white hover:text-primary-brand transition-colors flex items-center gap-2 text-[10px] font-black tracking-widest uppercase">
                        <LayoutDashboard className="size-3.5" />
                        Dashboard
                    </button>

                    <button
                        onClick={signOut}
                        className="text-slate-500 hover:text-red-400 transition-colors text-[9px] font-black uppercase tracking-widest"
                    >
                        Sign Out
                    </button>
                    <div className="size-8 rounded-lg bg-gradient-to-tr from-primary-brand/20 to-primary-brand/5 border border-white/10 shadow-inner overflow-hidden flex items-center justify-center" title={user?.email}>
                        <span className="text-[10px] font-black text-primary-brand uppercase">
                            {user?.email?.charAt(0) || "?"}
                        </span>
                    </div>
                </div>
            </header>

            <div className="w-full max-w-7xl px-8 py-16 flex-1">
                <div className="flex justify-between items-end mb-16 px-4">
                    <div className="space-y-1">
                        <h2 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Venture Pipeline</h2>
                        <p className="text-slate-500 text-xs font-bold tracking-widest uppercase opacity-60">
                            Managing <span className="text-white">{workspaces.length}</span> active ecosystem deployments
                        </p>
                    </div>

                    <ObsidianButton
                        onClick={handleCreateSprint}
                        disabled={isCreating}
                        size="lg"
                        className="flex items-center gap-3 px-6 h-12 rounded-xl group"
                    >
                        {isCreating ? <Loader2 className="size-4 animate-spin text-primary-brand" /> : <Plus className="size-5 group-hover:rotate-90 transition-transform duration-300" />}
                        <span className="text-xs font-black uppercase tracking-widest">
                            {isCreating ? "Initializing..." : "New Venture Sprint"}
                        </span>
                    </ObsidianButton>
                </div>

                {isLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-24">
                        <div className="relative">
                            <Loader2 className="h-16 w-16 animate-spin text-primary-brand/20" />
                            <Activity className="size-6 text-primary-brand absolute inset-0 m-auto animate-pulse" />
                        </div>
                        <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest mt-8 animate-pulse font-black">Decrypting Neural Stream...</p>
                    </div>
                ) : workspaces.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-40 rounded-[40px] border border-white/5 bg-white/[0.01] backdrop-blur-sm">
                        <div className="size-24 bg-white/[0.02] rounded-3xl flex items-center justify-center mb-8 border border-white/5 shadow-2xl relative overflow-hidden group">
                            <div className="absolute inset-0 bg-primary-brand/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <Layers className="size-10 text-slate-700 relative z-10" />
                        </div>
                        <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Void Detected</h3>
                        <p className="text-slate-500 text-center max-w-md mb-12 text-sm font-bold opacity-60 tracking-tight leading-relaxed">
                            No active ventures found in the decentralized ledger. Initiate a new sprint to manifest your vision.
                        </p>
                        <ObsidianButton onClick={handleCreateSprint} disabled={isCreating} variant="primary" className="px-10 h-14">
                            <span className="text-xs font-black uppercase tracking-widest">{isCreating ? "Initializing..." : "Initiate Founder Protocol"}</span>
                        </ObsidianButton>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {workspaces.map((ws) => (
                            <ObsidianCard
                                key={ws.id}
                                className="group relative flex flex-col min-h-[300px] p-0 overflow-hidden cursor-pointer bg-white/[0.01] hover:bg-white/[0.03] backdrop-blur-2xl border-white/[0.05] hover:border-primary-brand/40 transition-all duration-700 rounded-3xl"
                                onClick={() => router.push(`/workspace/${ws.id}`)}
                            >
                                {/* Refined Glass Glow */}
                                <div className="absolute -top-24 -right-24 size-48 bg-primary-brand/10 blur-[80px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                                <ObsidianCardHeader className="p-8 pb-4 relative z-10">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="size-11 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-primary-brand group-hover:scale-110 group-hover:bg-primary-brand/10 group-hover:border-primary-brand/40 transition-all duration-500 shadow-xl">
                                            {getPhaseIcon(ws.current_phase)}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {(() => {
                                                const score = calculateSprintScore(ws);
                                                if (score === null) return null;
                                                
                                                let colorClass = "bg-red-500/10 text-red-400 border-red-500/20";
                                                if (score >= 40 && score <= 69) colorClass = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                                                else if (score >= 70 && score <= 84) colorClass = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                                                else if (score >= 85) colorClass = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

                                                return (
                                                    <div className={`px-3 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest shadow-2xl backdrop-blur-md ${colorClass}`}>
                                                        Sprint Score: {score}
                                                    </div>
                                                );
                                            })()}
                                            <div className={`px-3 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest shadow-2xl backdrop-blur-md ${ws.current_phase === 'Visualizer'
                                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                : ws.current_phase === 'Builder'
                                                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                                    : 'bg-primary-brand/10 text-primary-brand border-primary-brand/20'
                                                }`}>
                                                {ws.current_phase || 'Ideation'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <h3 className="text-xl font-black text-white group-hover:text-primary-brand transition-colors line-clamp-2 truncate uppercase tracking-tighter leading-none mt-2">
                                            {ws.name && ws.name !== "Unnamed Project" ? ws.name : ws.raw_idea}
                                        </h3>
                                        <div className="flex items-center gap-2 opacity-40">
                                            <p className="text-[9px] text-slate-400 font-mono font-black tracking-widest uppercase">
                                                {format(new Date(ws.created_at), "MMM d, yyyy")}
                                            </p>
                                            <div className="size-1 rounded-full bg-slate-600" />
                                            <p className="text-[9px] text-slate-400 font-mono font-black tracking-widest uppercase">
                                                X-{ws.id.split('-')[0].toUpperCase()}
                                            </p>
                                        </div>
                                    </div>
                                </ObsidianCardHeader>

                                <ObsidianCardContent className="px-8 py-4 flex-1 relative z-10">
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <div className="h-1.5 w-full bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.02]">
                                                <div
                                                    className="h-full bg-gradient-to-r from-primary-brand to-primary-brand/60 shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all duration-1000 ease-out rounded-full"
                                                    style={{ width: `${getProgress(ws.current_phase)}%` }}
                                                />
                                            </div>
                                            <div className="flex justify-between text-[9px] text-slate-500 font-black uppercase tracking-widest opacity-60">
                                                <span>Pipeline Load</span>
                                                <span className="text-white">{getProgress(ws.current_phase)}%</span>
                                            </div>
                                        </div>
                                    </div>
                                </ObsidianCardContent>

                                <ObsidianCardFooter className="p-6 pt-4 border-t border-white/[0.03] mt-auto relative z-10 flex justify-between items-center bg-white/[0.01]">
                                    <button
                                        onClick={(e) => handleDelete(ws.id, e)}
                                        disabled={deletingId === ws.id}
                                        className="p-2 rounded-xl text-slate-600 hover:text-red-400 hover:bg-red-400/10 transition-all duration-300 border border-transparent hover:border-red-400/20"
                                    >
                                        {deletingId === ws.id ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                                    </button>

                                    <div className="flex items-center gap-2.5 text-[10px] font-black uppercase tracking-widest text-[#4f46e5] group-hover:text-white transition-all duration-300">
                                        Launch Command Center
                                        <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </ObsidianCardFooter>
                            </ObsidianCard>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
