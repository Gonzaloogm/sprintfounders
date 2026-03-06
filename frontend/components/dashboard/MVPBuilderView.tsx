import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface BuilderData {
    generated_code?: string;
    execution_logs?: string;
    status?: "success" | "failed";
}

interface MVPBuilderViewProps {
    builderData?: BuilderData;
    isBuilding: boolean;
    onRunBuild: () => void;
    onStop: () => void;
}

export default function MVPBuilderView({
    builderData,
    isBuilding,
    onRunBuild,
    onStop
}: MVPBuilderViewProps) {
    const hasResults = !!builderData?.generated_code;

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-center mb-6">
                <span className={`text-xs font-mono px-3 py-1 rounded-full border ${hasResults ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' : 'text-slate-500 bg-surface-dark border-border-dark'}`}>
                    {hasResults ? "MVP Build Complete" : "MVP Builder Standby"}
                </span>
            </div>

            <Card className="bg-surface-dark border-border-dark text-white shadow-xl overflow-hidden relative group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500 shadow-inner">
                            <span className="material-symbols-outlined text-[24px]">terminal</span>
                        </div>
                        <div>
                            <CardTitle className="text-xl">Cloud Sandbox Engine</CardTitle>
                            <p className="text-xs text-slate-500 font-mono mt-0.5">Powered by E2B • Google Gemini 2.0 Flash</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6 pb-8">
                    <div className="bg-background-dark/50 border border-border-dark rounded-xl p-6">
                        <h4 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px] text-amber-500">info</span>
                            Agent Objectives
                        </h4>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-sm text-slate-400">
                                <span className="text-amber-500/50 mt-1">•</span>
                                <span>Translate technical architecture into functional Python/FastAPI code.</span>
                            </li>
                            <li className="flex gap-3 text-sm text-slate-400">
                                <span className="text-amber-500/50 mt-1">•</span>
                                <span>Provision a secure, isolated cloud sandbox for immediate execution.</span>
                            </li>
                            <li className="flex gap-3 text-sm text-slate-400">
                                <span className="text-amber-500/50 mt-1">•</span>
                                <span>Validate the core API endpoints with automated test clients.</span>
                            </li>
                        </ul>
                    </div>

                    <div className="flex flex-col items-center justify-center pt-4">
                        {isBuilding ? (
                            <button
                                onClick={onStop}
                                className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-2xl shadow-xl shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-3 group"
                            >
                                <Loader2 className="animate-spin size-5" />
                                Stop Cloud Execution
                            </button>
                        ) : (
                            <button
                                onClick={onRunBuild}
                                className="px-8 py-4 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-2xl shadow-xl shadow-amber-500/20 transition-all active:scale-[0.98] flex items-center gap-3 group"
                            >
                                <span className="material-symbols-outlined text-[24px] group-hover:rotate-12 transition-transform">rocket_launch</span>
                                {hasResults ? "Rebuild MVP Sandbox" : "Start MVP Build"}
                            </button>
                        )}
                        <p className="text-[10px] text-slate-600 mt-4 font-mono tracking-wider uppercase">
                            Estimated Execution Time: ~15-30 seconds
                        </p>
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
