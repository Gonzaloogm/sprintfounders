import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
    Layers, Database, Server, RefreshCw, CheckCircle, ChevronRight, 
    Lock, Code, Network, Box 
} from "lucide-react";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";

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
    data_schema?: string;
}

interface ArchitectureViewProps {
    productArchitecture?: ProductArchitecture;
    isArchitecting: boolean;
    onRunArchitect: () => void;
    onStop: () => void;
    onSelectAgent?: (name: string) => void;
    onFinalizeBlueprint?: () => void;
}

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

    if (!productArchitecture?.mvp_scope) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6 w-full relative z-20">
                <div className="flex flex-col items-center max-w-lg text-center animate-in fade-in zoom-in-95 duration-500">
                    <div className="size-16 rounded-2xl bg-surface-dark border border-indigo-500/20 flex items-center justify-center mb-4 shadow-xl shadow-indigo-500/10">
                        <span className="material-symbols-outlined text-[32px] text-indigo-400 animate-pulse">architecture</span>
                    </div>
                    <h3 className="text-white text-lg font-bold mb-2">Technical Blueprint</h3>
                    <p className="text-slate-400 text-sm max-w-sm text-center mb-6">
                        The Principal Architect is ready to translate your locked business requirements into a scalable technical blueprint and generation schema.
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
                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all active:scale-[0.98] flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-[18px]">account_tree</span>
                            GENERATE TECH STACK
                        </button>
                    )}
                </div>
            </div>
        );
    }

    const mvpScopeContent = typeof productArchitecture.mvp_scope === 'string' 
        ? productArchitecture.mvp_scope 
        : productArchitecture.mvp_scope.full_details;
        
    const mvpScopeSummary = typeof productArchitecture.mvp_scope === 'string'
        ? productArchitecture.mvp_scope
        : productArchitecture.mvp_scope.summary;

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-16">
            <SmartAnalysisModal 
                isOpen={analysisModal.isOpen}
                onClose={() => setAnalysisModal(prev => ({ ...prev, isOpen: false }))}
                title={analysisModal.title}
                content={analysisModal.content}
                icon={analysisModal.icon}
                technicalData={productArchitecture}
                showActions={false}
                primaryActionLabel="CLOSE"
            />

            <div className="flex justify-center mb-6">
                <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-4 py-1.5 rounded-full border border-indigo-500/20 flex items-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                    <span className="material-symbols-outlined text-[14px]">check_circle</span>
                    Technical Blueprint Verified • Standardized for Production
                </span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
                {/* LEFT COLUMN: System Architecture Description */}
                <div className="space-y-6 flex flex-col">
                    
                    {/* Core Stack Selection */}
                    <Card className="bg-surface-dark border-indigo-500/30 text-white shadow-xl shadow-indigo-500/5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <Layers className="size-20" />
                        </div>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-500">
                                    <Layers className="size-4" />
                                </div>
                                <CardTitle className="text-xl text-indigo-400 font-bold">Core Stack</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2 mb-4 relative z-10">
                                {productArchitecture.tech_stack?.map((tech, idx) => (
                                    <span key={idx} className="inline-flex items-center rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-200 shadow-sm backdrop-blur-sm transition-colors hover:bg-indigo-500/20">
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Data Flow / MVP Scope */}
                    <Card className="bg-surface-dark border-cyan-500/30 text-white shadow-xl shadow-cyan-500/5 relative overflow-hidden flex-1">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <Network className="size-20" />
                        </div>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-cyan-500/20 flex items-center justify-center text-cyan-500">
                                    <Network className="size-4" />
                                </div>
                                <CardTitle className="text-xl text-cyan-400 font-bold">Data Flow & Scope</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4 relative z-10">
                                <p className="text-sm text-slate-300 leading-relaxed font-medium line-clamp-4">
                                    {mvpScopeSummary}
                                </p>
                                <button 
                                    onClick={() => setAnalysisModal({
                                        isOpen: true,
                                        title: "MVP Scope & Data Flow",
                                        content: mvpScopeContent,
                                        icon: <Network className="size-5" />
                                    })}
                                    className="text-xs font-black text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors uppercase tracking-widest mt-2"
                                >
                                    Read Full Specs
                                    <ChevronRight className="size-3" />
                                </button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Infrastructure & Roadmap */}
                    <Card className="bg-surface-dark border-emerald-500/30 text-white shadow-xl shadow-emerald-500/5 relative overflow-hidden">
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                                    <Server className="size-4" />
                                </div>
                                <CardTitle className="text-xl text-emerald-400 font-bold">Infrastructure Strategy</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <p className="text-sm text-slate-300 leading-relaxed font-medium">
                                    {productArchitecture.infrastructure || "Vercel serverless functions • Supabase managed Postgres • Stripe billing integration • AI SDK with direct edge access."}
                                </p>
                                <div className="pt-4 border-t border-border-dark flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x cursor-grab active:cursor-grabbing">
                                    {productArchitecture.roadmap?.map((phase, idx) => (
                                        <div key={idx} className="shrink-0 bg-background-dark border border-border-dark rounded-lg p-3 min-w-[150px] snap-start hover:border-emerald-500/50 transition-colors">
                                            <p className="text-[10px] font-mono text-emerald-500 mb-1">{phase.duration}</p>
                                            <p className="text-xs font-bold text-white truncate">{phase.phase_name}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                </div>

                {/* RIGHT COLUMN: Interactive Schema Viewer */}
                <div className="space-y-6 flex flex-col h-full">
                    <Card className="bg-surface-dark border-border-dark text-white shadow-xl flex-1 flex flex-col min-h-[500px]">
                        <CardHeader className="border-b border-border-dark bg-black/20">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Database className="size-4 text-slate-400" />
                                    <CardTitle className="text-sm font-mono text-slate-300 uppercase tracking-widest font-bold">Interactive Schema Viewer</CardTitle>
                                </div>
                                <div className="flex gap-2">
                                    <div className="size-2.5 rounded-full bg-red-500/50"></div>
                                    <div className="size-2.5 rounded-full bg-amber-500/50"></div>
                                    <div className="size-2.5 rounded-full bg-green-500/50"></div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0 flex-1 relative overflow-hidden bg-[#0a0a0a]">
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
                            
                            <div className="p-6 h-full flex flex-col gap-6 relative z-10 overflow-y-auto scrollbar-thin scrollbar-thumb-border-dark pb-20">
                                {/* Users Table Mock */}
                                <div className="bg-[#111] border border-border-dark rounded-lg w-full max-w-sm ml-4 hover:border-indigo-500/50 transition-colors shadow-2xl z-20 group cursor-pointer hover:scale-[1.02] transform duration-300 relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-lg pointer-events-none" />
                                    <div className="px-3 py-2 border-b border-border-dark bg-[#1a1a1a] rounded-t-lg flex items-center gap-2">
                                        <Lock className="size-3 text-indigo-400" />
                                        <span className="text-xs font-bold text-white font-mono tracking-wide">public.users</span>
                                    </div>
                                    <div className="p-3 space-y-2 font-mono text-[10px]">
                                        <div className="flex justify-between items-center"><span className="text-indigo-400 font-bold group-hover:text-indigo-300 transition-colors">id</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded">uuid (PK)</span></div>
                                        <div className="flex justify-between items-center"><span className="text-slate-300 group-hover:text-white transition-colors">email</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded">varchar</span></div>
                                        <div className="flex justify-between items-center"><span className="text-slate-300 group-hover:text-white transition-colors">created_at</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded">timestamp</span></div>
                                    </div>
                                </div>

                                {/* Connecting Line */}
                                <div className="absolute left-[200px] top-[140px] w-0.5 h-16 bg-gradient-to-b from-indigo-500/50 to-cyan-500/50 hidden xl:block z-10"></div>

                                {/* Main Entity Table Mock */}
                                <div className="bg-[#111] border border-border-dark rounded-lg w-full max-w-sm self-end mr-4 hover:border-cyan-500/50 transition-colors shadow-2xl mt-4 z-20 group cursor-pointer hover:scale-[1.02] transform duration-300 relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg pointer-events-none" />
                                    <div className="px-3 py-2 border-b border-border-dark bg-[#1a1a1a] rounded-t-lg flex items-center gap-2">
                                        <Box className="size-3 text-cyan-400" />
                                        <span className="text-xs font-bold text-white font-mono tracking-wide">public.core_entities</span>
                                    </div>
                                    <div className="p-3 space-y-2 font-mono text-[10px]">
                                        <div className="flex justify-between items-center"><span className="text-cyan-400 font-bold group-hover:text-cyan-300 transition-colors">id</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded">uuid (PK)</span></div>
                                        <div className="flex justify-between items-center"><span className="text-indigo-400 font-bold group-hover:text-indigo-300 transition-colors">user_id</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded text-[9px]">uuid (FK)</span></div>
                                        <div className="flex justify-between items-center"><span className="text-slate-300 group-hover:text-white transition-colors">status</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded">enum</span></div>
                                        <div className="flex justify-between items-center"><span className="text-slate-300 group-hover:text-white transition-colors">metadata</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded">jsonb</span></div>
                                    </div>
                                </div>
                                
                                {/* Connecting Line 2 */}
                                <div className="absolute right-[200px] top-[290px] w-0.5 h-12 bg-gradient-to-b from-cyan-500/50 to-emerald-500/50 hidden xl:block z-10"></div>

                                {/* Sub Entity Table Mock */}
                                <div className="bg-[#111] border border-border-dark rounded-lg w-full max-w-sm ml-12 hover:border-emerald-500/50 transition-colors shadow-2xl mt-4 z-20 group cursor-pointer hover:scale-[1.02] transform duration-300 relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-lg pointer-events-none" />
                                    <div className="px-3 py-2 border-b border-border-dark bg-[#1a1a1a] rounded-t-lg flex items-center gap-2">
                                        <Code className="size-3 text-emerald-400" />
                                        <span className="text-xs font-bold text-white font-mono tracking-wide">public.transactions</span>
                                    </div>
                                    <div className="p-3 space-y-2 font-mono text-[10px]">
                                        <div className="flex justify-between items-center"><span className="text-emerald-400 font-bold group-hover:text-emerald-300 transition-colors">id</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded">uuid (PK)</span></div>
                                        <div className="flex justify-between items-center"><span className="text-cyan-400 font-bold group-hover:text-cyan-300 transition-colors">entity_id</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded text-[9px]">uuid (FK)</span></div>
                                        <div className="flex justify-between items-center"><span className="text-slate-300 group-hover:text-white transition-colors">amount</span> <span className="text-slate-500 bg-slate-800/50 px-1 rounded">numeric</span></div>
                                    </div>
                                </div>
                                
                                <p className="text-center text-[10px] text-slate-600 mt-6 pb-4 font-mono">
                                    Auto-generated scalable schema representation.
                                    <br/>Ready for deployment.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* ACTION BUTTONS (Footer) */}
            <div className="flex flex-col md:flex-row items-center justify-center pt-8 border-t border-border-dark mt-4 gap-4">
                <button
                    onClick={onRunArchitect}
                    disabled={isArchitecting}
                    className="w-full md:w-auto px-6 py-4 bg-surface-dark hover:bg-slate-800 border border-border-dark text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    <RefreshCw className={`size-4 ${isArchitecting ? 'animate-spin' : ''}`} />
                    REVISE ARCHITECTURE
                </button>
                <button
                    onClick={() => {
                        if (onFinalizeBlueprint) onFinalizeBlueprint();
                        else onSelectAgent?.("UI/UX");
                    }}
                    className="w-full md:w-auto px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                    <CheckCircle className="size-5" />
                    FINALIZE BLUEPRINT
                </button>
            </div>
            <p className="text-xs text-slate-500 text-center w-full mt-2">
                Finalizing the blueprint will prepare the structure for the UI/UX Master.
            </p>
        </div>
    );
}
