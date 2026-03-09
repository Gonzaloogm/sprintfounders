import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import SmartExpandableText from "@/components/ui/SmartExpandableText";

interface MVPScopeDetail {
    summary: string;
    full_details: string;
}

interface RoadmapPhase {
    phase_name: string;
    duration: string;
    key_tasks: string[];
}

interface ProductArchitecture {
    mvp_scope: MVPScopeDetail | string; // string for backward compat
    tech_stack: string[];
    roadmap: RoadmapPhase[];
}

interface ArchitectureViewProps {
    productArchitecture?: ProductArchitecture;
    isArchitecting: boolean;
    onRunArchitect: () => void;
    onStop: () => void;
}

export default function ArchitectureView({
    productArchitecture,
    isArchitecting,
    onRunArchitect,
    onStop
}: ArchitectureViewProps) {
    if (!productArchitecture?.mvp_scope) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6 w-full relative z-20">
                <div className="flex flex-col items-center max-w-lg text-center animate-in fade-in zoom-in-95 duration-500">
                    <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                        <span className="material-symbols-outlined text-[32px] text-slate-400 animate-pulse">hourglass_top</span>
                    </div>
                    <h3 className="text-white text-lg font-bold mb-2">Awaiting Architecture Generation</h3>
                    <p className="text-slate-400 text-sm max-w-sm text-center mb-6">
                        Switch to the Market Researcher tab to review viability, or trigger the architecture generation manually if the process was interrupted.
                    </p>

                    {isArchitecting ? (
                        <button
                            onClick={onStop}
                            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
                            Stop Execution
                        </button>
                    ) : (
                        <button
                            onClick={onRunArchitect}
                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-[18px]">architecture</span>
                            Generate Architecture
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-center mb-6">
                <span className="text-xs font-mono text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                    Product Architecture Generated
                </span>
            </div>

            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-primary/50 transition-colors">
                <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="size-8 rounded bg-primary/20 flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined text-[20px]">flag</span>
                        </div>
                        <CardTitle className="text-lg">Strict MVP Scope</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <SmartExpandableText
                        summary={(productArchitecture.mvp_scope as any)?.summary ?? (productArchitecture.mvp_scope as string)}
                        fullDetails={(productArchitecture.mvp_scope as any)?.full_details}
                        className="font-medium"
                    />
                </CardContent>
            </Card>

            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-accent-cyan/50 transition-colors">
                <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="size-8 rounded bg-accent-cyan/20 flex items-center justify-center text-accent-cyan">
                            <span className="material-symbols-outlined text-[20px]">memory</span>
                        </div>
                        <CardTitle className="text-lg">Modern Tech Stack</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {productArchitecture.tech_stack?.map((tech, idx) => (
                            <span key={idx} className="inline-flex items-center rounded-full border border-border-dark bg-background-dark px-2.5 py-0.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-surface-dark">
                                {tech}
                            </span>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-accent-purple/50 transition-colors">
                <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="size-8 rounded bg-accent-purple/20 flex items-center justify-center text-accent-purple">
                            <span className="material-symbols-outlined text-[20px]">timeline</span>
                        </div>
                        <CardTitle className="text-lg">Step-by-Step Roadmap</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="relative border-l border-slate-700 ml-3 pl-6 space-y-8">
                        {productArchitecture.roadmap?.map((phase, idx) => (
                            <div key={idx} className="relative">
                                <div className="absolute -left-[31px] bg-background-dark border-2 border-accent-purple w-4 h-4 rounded-full mt-1.5" />
                                <h4 className="font-bold text-white flex items-center gap-3">
                                    {phase.phase_name}
                                    <span className="text-xs font-mono text-accent-purple bg-accent-purple/10 px-2 py-0.5 rounded border border-accent-purple/20">
                                        {phase.duration}
                                    </span>
                                </h4>
                                <ul className="mt-3 space-y-2">
                                    {phase.key_tasks?.map((task, tIdx) => (
                                        <li key={tIdx} className="text-sm text-slate-400 flex items-start gap-2">
                                            <span className="text-slate-600 mt-0.5">•</span>
                                            <span className="leading-tight">{task}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Localized Stop/Retry for already generated architecture */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-border-dark mt-12">
                {isArchitecting ? (
                    <button
                        onClick={onStop}
                        className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
                        Stop Execution
                    </button>
                ) : (
                    <button
                        onClick={onRunArchitect}
                        className="px-6 py-3 bg-surface-dark border border-primary/30 hover:bg-primary/10 text-primary font-bold rounded-xl transition-all active:scale-[0.98] flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined text-[18px]">refresh</span>
                        Regenerate Architecture
                    </button>
                )}
                <p className="text-xs text-slate-500 mt-2">
                    Click to refresh the product architecture and roadmap.
                </p>
            </div>
        </div>
    );
}
