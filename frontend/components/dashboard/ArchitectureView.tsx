import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
    Layers, Database, Server, RefreshCw, CheckCircle, ChevronRight, 
    Lock, Code, Network, Box, RotateCw, GitPullRequest, CheckCircle2,
    Cpu, Globe, ListChecks, Shield, Terminal, ArrowRight, Table2, Rocket
} from "lucide-react";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";
import EmptyAgentState from "./EmptyAgentState";
import { cn } from "@/lib/utils";
import { ProductArchitecture } from "@/types/workspace";



interface ArchitectureViewProps {
    productArchitecture?: ProductArchitecture;
    isArchitecting: boolean;
    onRunArchitect: () => void;
    onStop: () => void;
    onSelectAgent?: (name: string) => void;
    onFinalizeBlueprint?: () => void;
    telemetryLog?: string[];
    onProceed?: (current: string, next: string) => void;
    onReAnalyze?: (agent: string) => void;
}

import { AgentActionBar } from "./AgentActionBar";

const defaultArchitecture: ProductArchitecture = {
    mvp_scope: "",
    tech_stack: [],
    roadmap: [],
    infrastructure: ""
};

export default function ArchitectureView({
    productArchitecture,
    isArchitecting,
    onRunArchitect,
    onStop,
    onSelectAgent,
    onFinalizeBlueprint,
    telemetryLog = [],
    onProceed,
    onReAnalyze
}: ArchitectureViewProps) {
    const [analysisModal, setAnalysisModal] = useState<{ isOpen: boolean; title: string; content: string; icon: React.ReactNode }>({
        isOpen: false,
        title: "",
        content: "",
        icon: null
    });

    const data = productArchitecture || defaultArchitecture;

    // Top-level null safety guard — prevent crash on missing/incomplete data
    if (!productArchitecture || !productArchitecture.mvp_scope) {
        if (isArchitecting) {
            return (
                <div className="flex-1 flex flex-col items-center justify-center p-20 space-y-6 bg-zinc-950 rounded-3xl border border-zinc-800 m-6 animate-in fade-in duration-500">
                    <div className="relative">
                        <div className="size-16 rounded-full border border-indigo-500/30 bg-indigo-500/10 flex items-center justify-center animate-pulse">
                            <Layers className="size-6 text-indigo-500" />
                        </div>
                        <div className="absolute inset-0 rounded-full border border-indigo-500 animate-ping opacity-20" />
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <h3 className="text-xl font-bold tracking-tight text-white">Designing Architecture...</h3>
                        <p className="text-sm text-slate-400 font-mono">Generating technical blueprint and data schemas...</p>
                    </div>
                </div>
            );
        }
        return (
            <div className="w-full animate-in fade-in duration-700">
                <EmptyAgentState 
                    icon={Layers}
                    title="Technical Architect Ready"
                    description="Architecture analysis pending. Run the Architect agent to generate the technical blueprint."
                    actionLabel="Generate technical blueprint"
                    onAction={onRunArchitect}
                    isBusy={isArchitecting}
                    busyLabel="Designing Architecture..."
                    colorClassName="text-indigo-400"
                />
            </div>
        );
    }

    const mvpScopeContent = typeof data.mvp_scope === 'string' 
        ? data.mvp_scope 
        : data.mvp_scope?.full_details ?? '';
        
    const mvpScopeSummary = typeof data.mvp_scope === 'string'
        ? data.mvp_scope
        : data.mvp_scope?.summary ?? '';

    const isDataMissing = !mvpScopeContent && !mvpScopeSummary;

    if (isDataMissing) {
        return (
            <div className="w-full animate-in fade-in duration-700">
                <EmptyAgentState 
                    icon={Layers}
                    title="Technical Architect Ready"
                    description="Translate business requirements into a scalable technical blueprint, including data schemas, tech stack, and dev roadmap."
                    actionLabel="Generate technical blueprint"
                    onAction={onRunArchitect}
                    isBusy={isArchitecting}
                    busyLabel="Designing Architecture..."
                    colorClassName="text-indigo-400"
                />
            </div>
        );
    }

    return (
        <div className="w-full space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-16 font-sans">
            <SmartAnalysisModal 
                isOpen={analysisModal.isOpen}
                onClose={() => setAnalysisModal(prev => ({ ...prev, isOpen: false }))}
                title={analysisModal.title}
                content={analysisModal.content}
                icon={analysisModal.icon}
                technicalData={data}
                showActions={false}
                primaryActionLabel="CLOSE"
            />

            {/* Header Badge */}
            <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-md border border-indigo-500/20 flex items-center gap-2 uppercase tracking-widest font-black">
                    <CheckCircle2 className="size-3" />
                    Technical Blueprint v1.0.4-Verified
                </span>
                <div className="flex items-center gap-4 text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                    <span>latency: 14ms</span>
                    <div className="w-px h-3 bg-white/5" />
                    <span>sync: 100%</span>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-4 w-full h-[calc(100vh-280px)] min-h-[700px] animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                {/* LEFT SIDEBAR (col-span-3): Blueprint & Strategy */}
                <div className="col-span-12 lg:col-span-3 flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-1">
                    
                    {/* MVP Scope Card (Slim) */}
                    <Card className="bg-[#030303]/40 backdrop-blur-xl border border-white/[0.05] rounded-xl overflow-hidden flex flex-col shrink-0">
                        <div className="p-2.5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Network className="size-3 text-cyan-400" />
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Logic Flow</span>
                            </div>
                            <button 
                                onClick={() => setAnalysisModal({
                                    isOpen: true,
                                    title: "Full Technical Specifications",
                                    content: mvpScopeContent,
                                    icon: <Network className="size-5" />
                                })}
                                className="text-[8px] font-black text-cyan-400 hover:text-white transition-colors uppercase tracking-widest"
                            >
                                <ArrowRight className="size-2.5" />
                            </button>
                        </div>
                        <div className="p-3.5 space-y-2.5">
                            {mvpScopeSummary.split('. ').filter(s => s.length > 10).slice(0, 5).map((sentence, idx) => (
                                <div key={idx} className="flex gap-2 items-start group/item">
                                    <div className="mt-1.5 size-1 rounded-full bg-cyan-500/40" />
                                    <p className="text-[10px] text-slate-400 leading-relaxed font-sans line-clamp-2">
                                        {sentence.trim()}{sentence.endsWith('.') ? '' : '.'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Tech Stack (Compact) */}
                    <Card className="bg-[#030303]/40 backdrop-blur-xl border border-white/[0.05] rounded-xl overflow-hidden shrink-0">
                        <div className="p-2.5 border-b border-white/5 bg-white/[0.02]">
                            <div className="flex items-center gap-2">
                                <Cpu className="size-3 text-indigo-400" />
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Core Stack</span>
                            </div>
                        </div>
                        <div className="p-3 space-y-2">
                            {data.tech_stack?.map((tech, idx) => {
                                // Handle both string items and object items
                                if (typeof tech === 'string') {
                                    return (
                                        <div key={idx} className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-bold text-indigo-300/80 inline-block mr-1.5 mb-1">
                                            {tech}
                                        </div>
                                    );
                                }
                                // Object item: { technology, role, version, justification, rejected_alternative }
                                const item = tech as unknown as Record<string, string>;
                                return (
                                    <div key={idx} className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:border-indigo-500/20 transition-colors space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] font-bold text-white truncate">{item.technology ?? item.name ?? ''}</span>
                                            {item.version && (
                                                <span className="text-[8px] font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded-md shrink-0">
                                                    {item.version}
                                                </span>
                                            )}
                                        </div>
                                        {item.role && (
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{item.role}</p>
                                        )}
                                        {item.justification && (
                                            <p className="text-[9px] text-slate-500 leading-relaxed line-clamp-2">{item.justification}</p>
                                        )}
                                        {item.rejected_alternative && (
                                            <p className="text-[8px] text-slate-600 italic">
                                                vs. <span className="line-through">{item.rejected_alternative}</span>
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </Card>

                    {/* Environment & Roadmap (Mini) */}
                    <div className="space-y-4 mt-auto">
                        <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                            <div className="flex items-center gap-2 mb-2">
                                <Shield className="size-3 text-emerald-500" />
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Infra</span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-mono leading-tight">
                                {typeof data.infrastructure === 'string'
                                    ? (data.infrastructure?.split('.')[0] || "Scaled AWS Logic")
                                    : "Scaled AWS Logic"}
                            </p>
                        </div>

                        <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                            <div className="flex items-center gap-2 mb-2">
                                <RotateCw className="size-3 text-amber-500" />
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Roadmap</span>
                            </div>
                            <div className="space-y-1.5">
                                {data.roadmap?.slice(0, 3).map((phase, idx) => {
                                    const phaseName = typeof phase === 'string' ? phase : (phase?.phase_name ?? '');
                                    const duration = typeof phase === 'string' ? '' : (phase?.duration ?? '');
                                    return (
                                        <div key={idx} className="flex items-center justify-between text-[9px]">
                                            <span className="text-white/60 truncate max-w-[80px]">{phaseName}</span>
                                            {duration && <span className="text-amber-500/60 font-mono">{duration}</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* MAIN PANEL (col-span-9): Expanded Data Schema */}
                <div className="col-span-12 lg:col-span-9 flex flex-col gap-4 overflow-hidden">
                    <Card className="flex-1 bg-[#0a0a0c]/80 backdrop-blur-xl border border-white/[0.05] rounded-xl overflow-hidden flex flex-col shadow-2xl relative">
                        <div className="p-3.5 border-b border-white/5 bg-white/5 flex items-center justify-between z-10">
                            <div className="flex items-center gap-3">
                                <div className="size-7 rounded-lg bg-slate-500/10 border border-slate-500/20 flex items-center justify-center text-slate-400">
                                    <Database className="size-3.5" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <h3 className="text-sm font-black uppercase tracking-widest text-white">
                                        Relational Schema Architecture
                                    </h3>
                                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">
                                        Physical Data Model · Auto_Gen_V1
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                <div className="size-1.5 rounded-full bg-emerald-500" />
                                <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">Production Ready</span>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                            <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                                {data.data_schema && data.data_schema.length > 0 ? (
                                    data.data_schema.map((table, i) => (
                                        <div key={i} className="border border-white/[0.08] rounded-xl overflow-hidden min-w-0 flex flex-col group/table hover:border-indigo-500/30 transition-all shadow-none h-fit bg-black/40">
                                            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-3 bg-white/[0.02] group-hover/table:bg-indigo-500/5 transition-colors">
                                                <div className="p-1 rounded bg-indigo-500/10 border border-indigo-500/20 shrink-0">
                                                    <Table2 className="size-3 text-indigo-400" />
                                                </div>
                                                <span className="text-xs font-black text-white truncate min-w-0">
                                                    {table?.table_name ?? 'unknown'}
                                                </span>
                                            </div>
                                            <div className="divide-y divide-white/[0.04]">
                                                {(table?.columns ?? []).map((col, j) => (
                                                    <div key={j} className="px-4 py-2 flex items-center gap-2 min-w-0 hover:bg-white/[0.02] transition-colors group/row">
                                                        <span className="font-mono text-[11px] text-white/70 truncate flex-1 min-w-0">
                                                            {col?.name ?? ''}
                                                        </span>
                                                        <span className="font-mono text-[10px] text-blue-400/60 whitespace-nowrap shrink-0 ml-auto uppercase">
                                                            {col?.type ?? ''}
                                                        </span>
                                                        {col.is_primary_key && (
                                                            <span className="text-[8px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold shrink-0 border border-amber-500/20">PK</span>
                                                        )}
                                                        {col.is_foreign_key && (
                                                            <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold shrink-0 border border-emerald-500/20">FK</span>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                            {table?.description && (
                                                <div className="px-4 py-2 border-t border-white/5 bg-black/20 text-[9px] text-slate-500 italic line-clamp-1">
                                                    {typeof table.description === 'string' ? table.description : JSON.stringify(table.description)}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full h-64 flex flex-col items-center justify-center gap-4 opacity-20 border-2 border-dashed border-white/5 rounded-2xl">
                                        <Database className="size-12" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Mapping Strategic Entities...</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>
                </div>
            </div>


            {/* Assumptions & Open Questions */}
            {((data as any).weak_points?.length > 0 || (data as any).open_questions?.length > 0) && (
                <div className="mt-8 border-t border-amber-900/30 pt-6">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-amber-500 font-bold uppercase tracking-widest text-xs">⚠ Assumptions & Open Questions</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(data as any).weak_points?.length > 0 && (
                            <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
                                <h4 className="text-[10px] text-amber-400 font-bold uppercase mb-2 tracking-widest">Weak Points</h4>
                                <ul className="list-disc pl-4 space-y-1">
                                    {(data as any).weak_points.map((point: string, i: number) => (
                                        <li key={i} className="text-[11px] text-amber-300/80 leading-relaxed">{point}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {(data as any).open_questions?.length > 0 && (
                            <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
                                <h4 className="text-[10px] text-amber-400 font-bold uppercase mb-2 tracking-widest">Open Questions</h4>
                                <ul className="list-disc pl-4 space-y-1">
                                    {(data as any).open_questions.map((question: string, i: number) => (
                                        <li key={i} className="text-[11px] text-amber-300/80 leading-relaxed">{question}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {productArchitecture && (
                <AgentActionBar
                  primaryLabel="Validate & Proceed to UI/UX Design"
                  onPrimary={() => onProceed?.('Architect', 'UI/UX')}
                  secondaryActions={[
                    {
                      label: '↺ Re-analyze',
                      onClick: () => onReAnalyze?.('Architect'),
                      variant: 'default'
                    }
                  ]}
                  hint="Proceeding validates architecture and generates design specs"
                />
            )}
        </div>
    );
}
