import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
    Layers, Database, Server, RefreshCw, CheckCircle, ChevronRight, 
    Lock, Code, Network, Box, RotateCw, GitPullRequest, CheckCircle2 
} from "lucide-react";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";
import EmptyAgentState from "./EmptyAgentState";
import { cn } from "@/lib/utils";

interface DataSchemaColumn {
    name: string;
    type: string;
    is_primary_key?: boolean;
    is_foreign_key?: boolean;
    description: string;
}

interface DataSchemaTable {
    table_name: string;
    columns: DataSchemaColumn[];
    description: string;
}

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
    mvp_scope: MVPScopeDetail | string;
    tech_stack: string[];
    roadmap: RoadmapPhase[];
    infrastructure?: string;
    data_schema?: DataSchemaTable[];
}

interface ArchitectureViewProps {
    productArchitecture?: ProductArchitecture;
    isArchitecting: boolean;
    onRunArchitect: () => void;
    onStop: () => void;
    onSelectAgent?: (name: string) => void;
    onFinalizeBlueprint?: () => void;
}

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
    onFinalizeBlueprint
}: ArchitectureViewProps) {
    const [analysisModal, setAnalysisModal] = useState<{ isOpen: boolean; title: string; content: string; icon: React.ReactNode }>({
        isOpen: false,
        title: "",
        content: "",
        icon: null
    });

    const data = productArchitecture || defaultArchitecture;
    const isDataMissing = !productArchitecture?.mvp_scope;

    const mvpScopeContent = typeof data.mvp_scope === 'string' 
        ? data.mvp_scope 
        : data.mvp_scope.full_details;
        
    const mvpScopeSummary = typeof data.mvp_scope === 'string'
        ? data.mvp_scope
        : data.mvp_scope.summary;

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
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-16 font-sans">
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

            <div className="flex justify-center mb-6">
                <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-4 py-1.5 rounded-full border border-indigo-500/20 flex items-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.2)] uppercase tracking-widest font-black">
                    <CheckCircle2 className="size-3.5" />
                    Technical Blueprint Verified • Standardized for Production
                </span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
                {/* LEFT COLUMN: System Architecture Description */}
                <div className="space-y-6 flex flex-col">
                    
                    {/* Core Stack Selection */}
                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl text-white shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <Layers className="size-20" />
                        </div>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                    <Layers className="size-4" />
                                </div>
                                <CardTitle className="text-xl text-white font-extrabold tracking-tight">Core Stack</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2 mb-4 relative z-10">
                                {data.tech_stack?.length > 0 ? (
                                    data.tech_stack.map((tech, idx) => (
                                        <span key={idx} className="inline-flex items-center rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-300 shadow-sm backdrop-blur-sm transition-colors hover:bg-white/10">
                                            {tech}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-[10px] text-white/10 uppercase tracking-widest font-black italic">No stack data available</span>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Data Flow / MVP Scope */}
                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl text-white shadow-xl relative overflow-hidden flex-1">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <Network className="size-20" />
                        </div>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                                    <Network className="size-4" />
                                </div>
                                <CardTitle className="text-xl text-white font-extrabold tracking-tight">Data Flow & Scope</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4 relative z-10">
                                <p className="text-sm text-slate-300 leading-relaxed font-medium line-clamp-4 font-sans">
                                    {mvpScopeSummary}
                                </p>
                                <button 
                                    onClick={() => setAnalysisModal({
                                        isOpen: true,
                                        title: "MVP Scope & Data Flow",
                                        content: mvpScopeContent,
                                        icon: <Network className="size-5" />
                                    })}
                                    className="text-[10px] font-black text-cyan-400 hover:text-white flex items-center gap-1 transition-colors uppercase tracking-widest mt-2 font-sans"
                                >
                                    Read Full Specs
                                    <ChevronRight className="size-3" />
                                </button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Infrastructure & Roadmap */}
                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl text-white shadow-xl relative overflow-hidden">
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                                    <Server className="size-4" />
                                </div>
                                <CardTitle className="text-xl text-white font-extrabold tracking-tight">Infrastructure Strategy</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4 font-sans">
                                <p className="text-sm text-slate-300 leading-relaxed font-medium">
                                    {data.infrastructure || "Standardized Cloud Infrastructure"}
                                </p>
                                <div className="pt-4 border-t border-white/5 flex gap-3 overflow-x-auto pb-2 custom-scrollbar snap-x">
                                    {data.roadmap?.length > 0 ? (
                                        data.roadmap.map((phase, idx) => (
                                            <div key={idx} className="shrink-0 bg-[#0a0a0c]/40 border border-white/5 rounded-lg p-3 min-w-[150px] snap-start hover:border-emerald-500/50 transition-colors">
                                                <p className="text-[10px] font-mono text-emerald-500 mb-1">{phase.duration}</p>
                                                <p className="text-xs font-extrabold text-white truncate">{phase.phase_name}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-[10px] text-white/10 uppercase tracking-widest font-black py-4 w-full text-center border border-dashed border-white/5 rounded-lg">
                                            Awaiting Roadmap Generation
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                </div>

                {/* RIGHT COLUMN: Interactive Schema Viewer */}
                <div className="space-y-6 flex flex-col h-full font-sans">
                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl text-white shadow-xl flex-1 flex flex-col min-h-[500px]">
                        <CardHeader className="border-b border-white/5 bg-white/5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Database className="size-4 text-slate-400" />
                                    <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Data Schema</CardTitle>
                                </div>
                                <div className="flex gap-1.5">
                                    <div className="size-2 rounded-full bg-red-500/30 border border-red-500/50"></div>
                                    <div className="size-2 rounded-full bg-amber-500/30 border border-amber-500/50"></div>
                                    <div className="size-2 rounded-full bg-green-500/30 border border-green-500/50"></div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0 flex-1 relative overflow-hidden bg-[#0a0a0c]">
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
                            
                            <div className="p-6 h-full flex flex-col gap-6 relative z-10 overflow-y-auto custom-scrollbar pb-20 justify-center items-center">
                                {data.data_schema && Array.isArray(data.data_schema) && data.data_schema.length > 0 ? (
                                    <div className="w-full flex-1 flex flex-col gap-6 justify-start items-start">
                                        {data.data_schema.map((table, i) => (
                                            <div key={i} className="w-full bg-[#0a0a0c]/80 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
                                                <div className="bg-white/5 border-b border-white/5 px-4 py-3 flex flex-col">
                                                    <span className="text-white font-bold font-mono text-sm tracking-tight">{table.table_name}</span>
                                                    <span className="text-[10px] text-slate-400 mt-1">{table.description}</span>
                                                </div>
                                                <div className="p-0">
                                                    <table className="w-full text-left text-[11px] font-mono whitespace-nowrap">
                                                        <thead className="text-white/40 border-b border-white/5 bg-[#030303]/50">
                                                            <tr>
                                                                <th className="px-4 py-2 font-medium w-1/3">Column</th>
                                                                <th className="px-4 py-2 font-medium w-1/4">Type</th>
                                                                <th className="px-4 py-2 font-medium w-1/4">Key</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-white/[0.02]">
                                                            {table.columns.map((col, j) => (
                                                                <tr key={j} className="hover:bg-white/[0.02] transition-colors">
                                                                    <td className="px-4 py-2.5 text-slate-300 font-medium">{col.name}</td>
                                                                    <td className="px-4 py-2.5 text-indigo-400">{col.type}</td>
                                                                    <td className="px-4 py-2.5 flex gap-2 items-center">
                                                                        {col.is_primary_key && <span className="bg-amber-500/20 text-amber-500 border border-amber-500/30 px-1.5 py-0.5 rounded text-[8px] uppercase font-black tracking-widest">PK</span>}
                                                                        {col.is_foreign_key && <span className="bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 px-1.5 py-0.5 rounded text-[8px] uppercase font-black tracking-widest">FK</span>}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-4 py-12 opacity-80 h-full w-full">
                                        <Database className={cn("size-12", isArchitecting ? "text-blue-500 animate-pulse drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]" : "text-white/20")} />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-center text-white/40">
                                            {isArchitecting ? "Synthesizing Schema Models..." : "Data Schema Awaiting Simulation"}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* ACTION BUTTONS (Footer) */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-white/5 mt-4 animate-in fade-in zoom-in-95 duration-500 font-sans">
                <div className="size-12 rounded-full bg-indigo-500 flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(99,102,241,0.4)] border border-white/20">
                    <CheckCircle className="size-7 text-white" />
                </div>
                <p className="text-white text-lg font-black tracking-tight text-center uppercase">Architecture Finalized • Specs Locked</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-[0.3em] font-black mt-2 text-center">
                    Select UI/UX Master in Sidebar to proceed
                </p>
            </div>
        </div>
    );
}
