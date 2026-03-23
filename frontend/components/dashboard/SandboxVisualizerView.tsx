"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Terminal as TerminalIcon, Eye, Zap, RefreshCw, Layers, MonitorPlay } from "lucide-react";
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

            {/* Main Visualizer Content (Full Width) */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                {!builderData || (!builderData.files && !builderData.execution_logs) ? (
                    <div className="flex-1 flex flex-col items-center justify-center bg-[#0a0a0c]/40 border border-white/5 rounded-2xl backdrop-blur-xl animate-pulse">
                        <div className="size-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 shadow-[0_0_20px_rgba(99,102,241,0.1)]">
                            <MonitorPlay className="size-8" />
                        </div>
                        <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-2">Ready to Deploy to Cloud Sandbox</h3>
                        <p className="text-slate-500 text-[10px] font-mono uppercase tracking-widest max-w-xs text-center leading-relaxed">
                            Awaiting MVP Builder initialization. Once started, your live cloud environment will appear here.
                        </p>
                    </div>
                ) : (
                    <E2BTerminal 
                        builderData={builderData}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        onClose={() => {}} 
                    />
                )}
            </div>
        </div>
    );
}
