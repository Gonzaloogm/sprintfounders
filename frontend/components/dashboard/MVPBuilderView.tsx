import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2, Lock } from "lucide-react";

interface BuilderData {
    generated_code?: string;
    execution_logs?: string;
    status?: "success" | "failed";
}

interface MVPBuilderViewProps {
    workspaceId: string;
    builderData?: {
        generated_code?: string;
        execution_logs?: string;
        live_url?: string;
        status?: string;
        suggestions?: string[];
        current_phase_index?: number;
    };
    roadmap?: {
        phase_name: string;
        duration: string;
        key_tasks: string[];
    }[];
    uiUXDesign?: any;
    isBuilding: boolean;
    onRunBuild: () => void;
    onFixBuild?: () => void;
    onRunIteration: (prompt: string) => void;
    onRunNextPhase: () => void;
    onStop: () => void;
}

export default function MVPBuilderView({
    workspaceId,
    builderData,
    roadmap,
    uiUXDesign,
    isBuilding,
    onRunBuild,
    onFixBuild,
    onRunIteration,
    onRunNextPhase,
    onStop
}: MVPBuilderViewProps) {
    const [iterationPrompt, setIterationPrompt] = React.useState("");
    const hasResults = !!builderData?.generated_code;
    const isSuccess = builderData?.status === "success";
    const suggestions = builderData?.suggestions || [];
    const currentPhaseIndex = builderData?.current_phase_index || 0;
    const nextPhase = roadmap && currentPhaseIndex < roadmap.length ? roadmap[currentPhaseIndex] : null;

    const hasArch = !!(roadmap && roadmap.length > 0);
    const hasUI = !!(uiUXDesign?.theme_name);
    const progress = (hasArch ? 50 : 0) + (hasUI ? 50 : 0);

    if (progress < 100 && !hasResults) {
        return (
            <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 text-white shadow-xl overflow-hidden relative group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                            <div className={`size-10 rounded-xl ${progress === 100 ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-800 text-slate-500'} flex items-center justify-center inner-glow`}>
                                <Lock className="size-5" />
                            </div>
                            <div>
                                <CardTitle className="text-xl">Prerequisites Required</CardTitle>
                                <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-widest">Build Pipeline Locked</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="py-12 flex flex-col items-center">
                        <div className="size-16 rounded-full bg-slate-800/20 flex items-center justify-center text-slate-500 mb-6 border border-white/5 inner-glow">
                            <Lock className="size-8" />
                        </div>
                        <h4 className="text-lg font-extrabold text-white mb-2">Development Prerequisites</h4>
                        <p className="text-sm text-slate-400 max-w-md mx-auto mb-10 text-center">
                            The MVP Builder requires both a technical roadmap and a design system to provision your environment and generate code.
                        </p>

                        <div className="w-full max-w-sm space-y-6">
                            {/* Progress bar */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Build Readiness</span>
                                    <span className="text-xs font-mono font-bold text-amber-500">{progress}%</span>
                                </div>
                                <div className="w-full h-2 bg-background-dark/50 rounded-full overflow-hidden border border-white/5">
                                    <div
                                        className="h-full bg-amber-500 transition-all duration-1000 ease-out"
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Checklist */}
                            <div className="space-y-3 bg-black/40 p-4 rounded-xl border border-white/5 inner-glow">
                                <div className="flex items-center gap-3">
                                    <div className={`size-5 rounded-full flex items-center justify-center ${hasArch ? 'bg-green-500/20 text-green-500' : 'bg-slate-800 text-slate-600'}`}>
                                        <span className="material-symbols-outlined text-[14px]">{hasArch ? 'check' : 'circle'}</span>
                                    </div>
                                    <span className={`text-sm font-medium ${hasArch ? 'text-slate-200' : 'text-slate-500'}`}>Step 1: Product Architecture</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className={`size-5 rounded-full flex items-center justify-center ${hasUI ? 'bg-green-500/20 text-green-500' : 'bg-slate-800 text-slate-600'}`}>
                                        <span className="material-symbols-outlined text-[14px]">{hasUI ? 'check' : 'circle'}</span>
                                    </div>
                                    <span className={`text-sm font-medium ${hasUI ? 'text-slate-200' : 'text-slate-500'}`}>Step 2: UI/UX Design System</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-center mb-6">
                <span className={`text-[10px] font-mono px-3 py-1 rounded-full border uppercase tracking-widest ${hasResults ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' : 'text-slate-500 bg-[#16161a]/60 border-white/5'}`}>
                    {hasResults ? "MVP Build Complete" : "MVP Builder Standby"}
                </span>
            </div>

            <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 text-white shadow-xl overflow-hidden relative group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500 inner-glow">
                            <span className="material-symbols-outlined text-[24px]">terminal</span>
                        </div>
                        <div>
                            <CardTitle className="text-xl">Cloud Sandbox Engine</CardTitle>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-widest">Powered by E2B • Google Gemini Pro</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6 pb-8">
                    {!isSuccess && (
                        <div className="bg-[#0a0a0c]/60 border border-white/5 rounded-xl p-6 inner-glow">
                            <h4 className="text-xs font-black text-slate-400 mb-4 flex items-center gap-2 uppercase tracking-widest">
                                <span className="material-symbols-outlined text-[18px] text-amber-500">info</span>
                                Agent Objectives
                            </h4>
                            <ul className="space-y-3">
                                <li className="flex gap-3 text-sm text-slate-400">
                                    <span className="text-amber-500/50 mt-1">•</span>
                                    <span className="leading-relaxed">Translate technical architecture into functional Python/FastAPI code.</span>
                                </li>
                                <li className="flex gap-3 text-sm text-slate-400">
                                    <span className="text-amber-500/50 mt-1">•</span>
                                    <span className="leading-relaxed">Provision a secure, isolated cloud sandbox for immediate execution.</span>
                                </li>
                                <li className="flex gap-3 text-sm text-slate-400">
                                    <span className="text-amber-500/50 mt-1">•</span>
                                    <span className="leading-relaxed">Validate the core API endpoints with automated test clients.</span>
                                </li>
                            </ul>
                        </div>
                    )}

                    {isSuccess && (
                        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
                            <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-8 flex flex-col items-center text-center inner-glow">
                                <div className="size-14 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 mb-6 inner-glow border border-green-500/30">
                                    <span className="material-symbols-outlined text-[36px]">check_circle</span>
                                </div>
                                <h4 className="text-xl font-extrabold text-white mb-2 tracking-tight">MVP Full-Stack Prototype Ready</h4>
                                <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                                    Your application is now running in a secure cloud sandbox. Open the **Live Preview** tab in the sidebar to interact with it.
                                </p>
                            </div>

                            {nextPhase && (
                                <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-6 border-dashed animate-in fade-in slide-in-from-top-4 duration-700 inner-glow">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <span className="material-symbols-outlined text-amber-500">flag</span>
                                            <h5 className="text-[10px] font-black text-amber-200 uppercase tracking-widest leading-none">Next Milestone</h5>
                                        </div>
                                        <span className="text-[10px] font-mono text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                                            Phase {currentPhaseIndex + 1} of {roadmap?.length}
                                        </span>
                                    </div>

                                    <div className="mb-6">
                                        <h6 className="text-lg font-extrabold text-white mb-3 tracking-tight">{nextPhase.phase_name}</h6>
                                        <ul className="space-y-2">
                                            {nextPhase.key_tasks.map((task, i) => (
                                                <li key={i} className="flex gap-2 text-sm text-slate-400">
                                                    <span className="text-amber-500 mt-1">▹</span>
                                                    <span>{task}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <button
                                        disabled={isBuilding}
                                        onClick={onRunNextPhase}
                                        className="w-full py-4 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-extrabold rounded-xl transition-all shadow-xl shadow-amber-900/20 flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                                    >
                                        {isBuilding ? <Loader2 className="animate-spin size-4" /> : <span className="material-symbols-outlined text-[20px]">play_circle</span>}
                                        {isBuilding ? "Executing Phase..." : `Build Phase ${currentPhaseIndex + 1}`}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {hasResults && (
                        <div className="bg-[#0a0a0c]/40 border border-white/5 rounded-xl p-6 space-y-4 group/chat animate-in fade-in slide-in-from-top-4 duration-500 inner-glow">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-amber-500 text-[20px]">smart_toy</span>
                                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Iterate with AI Agent</h5>
                            </div>

                            {suggestions.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-3 mt-3 animate-in fade-in slide-in-from-right-4 duration-500">
                                    {suggestions.map((s: string, idx: number) => (
                                        <button
                                            key={idx}
                                            onClick={() => {
                                                setIterationPrompt(s);
                                                document.getElementById('iteration-textarea')?.focus();
                                            }}
                                            className="bg-[#16161a]/60 border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg px-3 py-1.5 text-xs transition-all duration-200 cursor-pointer inner-glow"
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <textarea
                                id="iteration-textarea"
                                value={iterationPrompt}
                                onChange={(e) => setIterationPrompt(e.target.value)}
                                placeholder="Need changes? Prompt the AI Agent (e.g., 'Add a dark mode toggle')"
                                className="w-full h-24 bg-[#0a0a0c] border border-white/5 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors resize-none placeholder:text-slate-600 inner-glow"
                            />
                            <div className="flex justify-end">
                                <button
                                    disabled={!iterationPrompt.trim() || isBuilding}
                                    onClick={() => {
                                        onRunIteration(iterationPrompt);
                                        setIterationPrompt("");
                                    }}
                                    className="px-6 py-2.5 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white text-[10px] font-black rounded-lg border border-white/5 transition-all flex items-center gap-2 uppercase tracking-widest inner-glow"
                                >
                                    {isBuilding ? (
                                        <Loader2 className="animate-spin size-3" />
                                    ) : (
                                        <span className="material-symbols-outlined text-[16px]">refresh</span>
                                    )}
                                    {isBuilding ? "Rebuilding Sandbox..." : "Iterate Prototype"}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col items-center justify-center pt-4">
                        {isBuilding && !isSuccess ? (
                            <button
                                onClick={onStop}
                                className="px-8 py-4 bg-red-600/10 border border-red-500/30 hover:bg-red-600 text-red-500 hover:text-white font-extrabold rounded-2xl shadow-xl transition-all active:scale-[0.98] flex items-center gap-3 group uppercase tracking-widest text-xs"
                            >
                                <Loader2 className="animate-spin size-5" />
                                Stop Cloud Execution
                            </button>
                        ) : !isSuccess ? (
                            builderData?.status === "failed" ? (
                                <div className="flex gap-4">
                                    <button
                                        onClick={onFixBuild}
                                        className="px-8 py-4 bg-blue-600/10 border border-blue-500/30 hover:bg-blue-600 text-blue-500 hover:text-white font-extrabold rounded-2xl shadow-xl transition-all flex items-center gap-3 uppercase tracking-widest text-xs"
                                    >
                                        <span className="material-symbols-outlined text-[20px]">healing</span>
                                        Fix Problems
                                    </button>
                                    <button
                                        onClick={onRunBuild}
                                        className="px-8 py-4 bg-transparent border-2 border-red-500/30 hover:bg-red-500/10 text-red-500 font-extrabold rounded-2xl transition-all flex items-center gap-3 uppercase tracking-widest text-xs"
                                    >
                                        <span className="material-symbols-outlined text-[20px]">delete_forever</span>
                                        Factory Reset
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={onRunBuild}
                                    className="px-10 py-5 bg-amber-600 hover:bg-amber-500 text-white font-black rounded-2xl shadow-2xl shadow-amber-500/20 transition-all active:scale-[0.95] flex items-center gap-3 group uppercase tracking-[0.2em] text-xs relative overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-white/10 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out"></div>
                                    <span className="material-symbols-outlined text-[24px] relative z-10 group-hover:rotate-12 transition-transform">rocket_launch</span>
                                    <span className="relative z-10">{hasResults ? "Rebuild MVP Sandbox" : "Start MVP Build"}</span>
                                </button>
                            )
                        ) : null}
                        {!isBuilding && (
                            <p className="text-[9px] text-slate-600 mt-6 font-mono tracking-widest uppercase">
                                {isSuccess ? "Sandbox active for 15 minutes" : "Estimated Execution Time: ~15-30 seconds"}
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {builderData?.status === "failed" && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                    <span className="material-symbols-outlined text-red-500">error</span>
                    <div>
                        <h5 className="text-sm font-bold text-red-400">Build Cycle Interrupted</h5>
                        <p className="text-xs text-red-500/70 mt-1">Check the E2B Cloud Terminal for full error logs and debugging information.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
