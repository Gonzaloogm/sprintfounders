"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, ArrowRight, Trash2 } from "lucide-react";

interface Workspace {
    id: string;
    created_at: string;
    name?: string;
    raw_idea: string;
    current_phase?: string;
}

export default function DashboardPage() {
    const router = useRouter();
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchWorkspaces() {
            try {
                const { data, error } = await supabase
                    .from("workspaces")
                    .select("id, created_at, name, raw_idea, current_phase")
                    .order("created_at", { ascending: false });

                if (error) {
                    throw error;
                }

                setWorkspaces(data || []);
            } catch (err: any) {
                console.error("Error fetching workspaces:", err);
                setError(err.message || "Failed to load workspaces.");
            } finally {
                setIsLoading(false);
            }
        }

        fetchWorkspaces();
    }, []);

    const handleCreateSprint = async () => {
        setIsCreating(true);
        setError(null);
        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/workspaces", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.detail || "Failed to create workspace.");
            }

            const data = await res.json();
            if (!data?.id) throw new Error("Invalid response from server.");

            router.push(`/workspace/${data.id}`);
        } catch (err: any) {
            console.error("Error creating workspace:", err);
            setError(err.message || "Something went wrong.");
            setIsCreating(false);
        }
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        if (deletingId) return; // Prevent double clicks
        setDeletingId(id);
        setError(null);

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/workspaces/${id}`, {
                method: "DELETE",
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.detail || "Failed to delete workspace.");
            }

            // Optimistic fast update
            setWorkspaces(prev => prev.filter(w => w.id !== id));
        } catch (err: any) {
            console.error("Error deleting workspace:", err);
            setError(err.message || "Failed to delete workspace.");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className="min-h-screen bg-background-dark flex flex-col items-center">
            {/* Minimal Header */}
            <header className="w-full flex justify-between items-center py-6 px-10 border-b border-border-dark bg-surface-dark top-0 sticky z-50">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)]">
                        <Sparkles className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-white leading-none">
                            SprintFounders
                        </h1>
                        <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-semibold">
                            Testing Grounds
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button className="text-slate-400 hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-[20px]">settings</span>
                    </button>
                    <div className="size-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border-2 border-surface-dark shadow-sm"></div>
                </div>
            </header>

            <div className="w-full max-w-6xl px-8 py-12 flex-1 flex flex-col">
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-2">Projects Dashboard</h2>
                        <p className="text-slate-400">Manage your AI-evaluated startup sprints.</p>
                    </div>

                    <Button
                        onClick={handleCreateSprint}
                        disabled={isCreating}
                        size="lg"
                        className="gap-2 bg-surface-dark border border-border-dark hover:bg-white/5 text-slate-300 hover:text-white transition-all duration-200"
                    >
                        {isCreating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Sparkles className="h-4 w-4" />
                        )}
                        {isCreating ? "Initializing..." : "New Sprint"}
                    </Button>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl mb-8">
                        {error}
                    </div>
                )}

                {isLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-50">
                        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                        <p className="text-slate-400">Loading workspaces...</p>
                    </div>
                ) : workspaces.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-20 border border-dashed border-border-dark rounded-3xl bg-surface-dark/30">
                        <div className="size-20 bg-background-dark rounded-full flex items-center justify-center shadow-inner mb-6">
                            <span className="material-symbols-outlined text-[40px] text-slate-500">
                                rocket_launch
                            </span>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
                        <p className="text-slate-400 text-center max-w-sm mb-8">
                            You haven't initiated any sprints. Create a new sprint to let the Agent Team evaluate your startup idea.
                        </p>
                        <Button
                            onClick={handleCreateSprint}
                            disabled={isCreating}
                            variant="outline"
                            className="gap-2 border-primary/50 text-indigo-400 hover:bg-primary/10 hover:text-indigo-300"
                        >
                            <Sparkles className="h-4 w-4" />
                            Create your first Sprint
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {workspaces.map((ws) => (
                            <Card
                                key={ws.id}
                                onClick={() => router.push(`/workspace/${ws.id}`)}
                                className="bg-surface-dark border-border-dark cursor-pointer hover:border-primary/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-primary/5 transition-all duration-300 group overflow-hidden relative"
                            >
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary/50 transition-all duration-500" />

                                <button
                                    onClick={(e) => handleDelete(ws.id, e)}
                                    disabled={deletingId === ws.id}
                                    className="absolute top-3 right-3 z-10 p-2 rounded-lg opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-500 hover:bg-red-500/10 transition-all duration-200 disabled:opacity-50"
                                    title="Delete Project"
                                >
                                    {deletingId === ws.id ? (
                                        <Loader2 className="size-4 animate-spin text-red-500" />
                                    ) : (
                                        <Trash2 className="size-4" />
                                    )}
                                </button>

                                <CardHeader className="pb-3 border-b border-border-dark/50 bg-background-dark/30">
                                    <div className="flex justify-between items-start">
                                        <div className="size-10 rounded-xl bg-background-dark border border-border-dark flex items-center justify-center shadow-inner text-indigo-400 group-hover:scale-110 transition-transform duration-300">
                                            <span className="material-symbols-outlined">
                                                layers
                                            </span>
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <CardTitle className="text-lg text-white font-semibold group-hover:text-indigo-300 transition-colors">
                                            {ws.name || "Unnamed Project"}
                                        </CardTitle>
                                        <p className="text-sm text-slate-400 mt-1 font-mono">
                                            {format(new Date(ws.created_at), "MMM d, yyyy")}
                                        </p>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6 pb-2">
                                    <div className="flex items-center gap-4 text-sm text-slate-400">
                                        <div className="flex items-center gap-1.5">
                                            <span className="material-symbols-outlined text-[16px] text-green-400">check_circle</span>
                                            <span>{ws.current_phase === 'VC Analysis' ? 'Analyzed' : 'In Progress'}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="material-symbols-outlined text-[16px] text-blue-400">rocket_launch</span>
                                            <span className="text-xs uppercase font-bold tracking-tighter bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20">
                                                {ws.current_phase || 'Idea Stage'}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter className="pt-4 border-t border-border-dark/50 bg-background-dark/20 flex justify-between items-center text-sm text-slate-500 group-hover:text-indigo-400 transition-colors">
                                    <span className="font-mono text-xs opacity-60">ID: {ws.id.split('-')[0]}</span>
                                    <div className="flex items-center gap-1">
                                        <span className="font-medium group-hover:-translate-x-1 transition-transform">Enter Sprint Board</span>
                                        <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                    </div>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
