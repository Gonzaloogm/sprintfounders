"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Terminal as TerminalIcon, Eye, Zap, RefreshCw, Layers } from "lucide-react";
import E2BTerminal from "./E2BTerminal";

interface SandboxVisualizerViewProps {
    workspaceId: string;
    builderData?: any;
    isAdapting?: boolean;
    onRunAdaptation: () => void;
}

export default function SandboxVisualizerView({
    workspaceId,
    builderData,
    isAdapting,
    onRunAdaptation
}: SandboxVisualizerViewProps) {
    const [activeTab, setActiveTab] = useState<"terminal" | "preview">("preview");

    return (
        <div className="w-full h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Control Bar & Sync Status */}
            <div className="bg-[#030303]/40 backdrop-blur-xl border border-white/[0.05] rounded-2xl px-6 py-4 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="size-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                            <Layers className="size-5" />
                        </div>
                        <div>
                            <h3 className="text-white font-black text-xs uppercase tracking-widest font-display">Sandbox Adaptor Engine</h3>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-widest">
                                {isAdapting ? "Refining Codebase..." : "System Synced • Visualizer Ready"}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onRunAdaptation}
                            disabled={isAdapting}
                            className="h-10 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-black rounded-lg transition-all flex items-center gap-2 uppercase tracking-widest shadow-lg shadow-indigo-600/20 active:scale-95"
                        >
                            {isAdapting ? <RefreshCw className="size-3 animate-spin" /> : <Zap className="size-3" />}
                            Re-Sync & Adapt
                        </button>
                    </div>
                </div>

                {/* Transformation Bridge / Sync Status */}
                <div className="pt-2 flex items-center gap-4">
                    <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden relative">
                         <div className={`h-full bg-gradient-to-r from-emerald-500 to-indigo-500 transition-all duration-1000 ${isAdapting ? "w-1/2 animate-pulse" : "w-full"}`} />
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                         <div className="flex items-center gap-2">
                             <div className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                             <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Production Build</span>
                         </div>
                         <div className="text-white/20 select-none">→</div>
                         <div className="flex items-center gap-2">
                             <div className={`size-1.5 rounded-full ${isAdapting ? "bg-amber-500 animate-pulse" : "bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"}`} />
                             <span className={`text-[9px] font-black uppercase tracking-widest ${isAdapting ? "text-amber-500/60" : "text-white/40"}`}>Sandbox Adaptor</span>
                         </div>
                    </div>
                </div>
            </div>

            {/* Main Visualizer Content (Full Width) */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                 <E2BTerminal 
                    builderData={builderData}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onClose={() => {}} // No close button needed here as it's the main view
                 />
            </div>
        </div>
    );
}
