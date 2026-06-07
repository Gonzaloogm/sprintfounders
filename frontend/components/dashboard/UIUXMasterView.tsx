"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Palette, Type, Layout, Terminal, Sparkles, RefreshCw, LockKeyhole, ShieldCheck, ArrowRight, Activity, Gauge, List, Database, Map } from "lucide-react";
import { UIUXDesign } from "@/types/workspace";



interface UIUXMasterViewProps {
    uiUXDesign?: UIUXDesign;
    productArchitecture?: any;
    isUIUXing: boolean;
    onRunUIUX: () => void;
    onStop: () => void;
    onSelectAgent: (name: string) => void;
    onProceed?: (current: string, next: string) => void;
    onReAnalyze?: (agent: string) => void;
}

import { AgentActionBar } from "./AgentActionBar";

const defaultUIUXDesign: UIUXDesign = {
    theme_name: "Matte Zinc Skeleton",
    concept: "Premium professional aesthetic with deep matte surfaces.",
    color_palette: {
        background: "#030303",
        surface: "#09090b",
        primary: "#6366f1",
        text: "#ffffff"
    },
    typography: {
        headings: "Inter",
        body: "Inter"
    },
    user_flows: [],
    view_blueprints: []
};

export default function UIUXMasterView({ 
    uiUXDesign, 
    productArchitecture, 
    isUIUXing, 
    onRunUIUX, 
    onStop, 
    onSelectAgent,
    onProceed,
    onReAnalyze
}: UIUXMasterViewProps) {
    const hasArch = !!productArchitecture && Object.keys(productArchitecture).length > 0;
    const data = uiUXDesign || defaultUIUXDesign;
    const isDataMissing = !uiUXDesign;

    return (
        <div className="max-w-5xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-16 font-sans">
            {!hasArch ? (
                <div className="flex flex-col items-center justify-center p-8 bg-zinc-950/50 border border-zinc-800 rounded-2xl animate-in fade-in duration-500 mb-6 font-sans">
                    <div className="size-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4">
                        <LockKeyhole className="size-6 text-indigo-500" />
                    </div>
                    <h3 className="text-white text-sm font-bold uppercase tracking-widest mb-2 font-display">Design Architecture Locked</h3>
                    <p className="text-white/40 text-[10px] uppercase tracking-tighter mb-6 text-center max-w-md">The UI/UX Master needs an architectural blueprint before generating visual specifications.</p>
                </div>
            ) : isDataMissing && (
                <div className="flex flex-col items-center justify-center p-12 bg-zinc-950 border border-zinc-800 rounded-2xl animate-in fade-in duration-500 mb-6 font-sans text-center relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
                    <div className="size-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                        <Layout className="size-8 text-indigo-500" />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-3 tracking-tight uppercase">UX Architecture Engine</h2>
                    <p className="text-white/40 text-xs max-w-md mb-10 leading-relaxed font-medium">Map your technical database schema directly into intelligent user flows and strictly structured view blueprints.</p>
                    
                    {isUIUXing ? (
                        <button
                            onClick={onStop}
                            className="h-12 px-8 bg-zinc-900 border border-red-900/30 text-red-500 font-bold rounded-xl transition-all flex items-center gap-3 text-[10px] uppercase tracking-widest"
                        >
                            <RefreshCw className="size-4 animate-spin" />
                            Halting Generation...
                        </button>
                    ) : (
                        <button
                            onClick={onRunUIUX}
                            className="h-14 px-10 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-500 active:scale-95 transition-all flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] font-data group"
                        >
                            <Sparkles className="size-5 group-hover:rotate-12 transition-transform" />
                            Generate UX Architecture
                        </button>
                    )}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">
                            Experience Architecture
                        </div>
                        <h2 className="text-white text-3xl font-black tracking-tighter capitalize">{data.theme_name}</h2>
                    </div>
                    <p className="text-zinc-400 text-sm italic pr-4 border-l-2 border-indigo-500/30 pl-3 leading-relaxed">
                        {data.concept || "Intelligently mapping data structures to human-centered interfaces."}
                    </p>
                </div>
                {!isDataMissing && (
                    <button
                        onClick={onRunUIUX}
                        disabled={isUIUXing}
                        className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl text-[10px] font-black transition-all disabled:opacity-50 uppercase tracking-widest"
                    >
                        <RefreshCw className={`size-3 ${isUIUXing ? 'animate-spin' : ''}`} />
                        Regenerate Maps
                    </button>
                )}
            </div>

            {/* Section 1: User Journey Map */}
            {data.user_flows && data.user_flows.length > 0 && (
                <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                    <div className="flex items-center gap-2 mb-4">
                        <Map className="size-5 text-indigo-400" />
                        <h3 className="text-sm font-black text-white uppercase tracking-widest">User Journey Map</h3>
                    </div>
                    
                    <div className="grid gap-4">
                        {data.user_flows.map((flow, idx) => (
                            <Card key={idx} className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-colors">
                                <CardHeader className="border-b border-zinc-800/50 bg-white/[0.02] py-4">
                                    <div className="flex items-center justify-between mb-1">
                                        <CardTitle className="text-sm text-white font-bold tracking-tight">{flow.persona} Journey</CardTitle>
                                        <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded text-[9px] text-indigo-400 font-mono uppercase tracking-widest">{flow.trigger}</span>
                                    </div>
                                    <p className="text-[10px] text-zinc-400 mt-1">Exit Condition: <span className="text-emerald-400">{flow.exit_condition}</span></p>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="flex items-center flex-wrap gap-y-4 overflow-x-auto custom-scrollbar pb-2">
                                        {flow.happy_path && flow.happy_path.map((step, sIdx) => (
                                            <React.Fragment key={sIdx}>
                                                <div className="shrink-0 max-w-[160px] min-w-[120px] bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center p-3 text-center">
                                                    <span className="text-[11px] text-zinc-300 font-medium leading-snug">{step}</span>
                                                </div>
                                                {sIdx < flow.happy_path.length - 1 && (
                                                    <ArrowRight className="size-4 text-zinc-600 shrink-0 mx-2" />
                                                )}
                                            </React.Fragment>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Section 2: View Hierarchy */}
            {data.view_blueprints && data.view_blueprints.length > 0 && (
                <div className="space-y-4 mt-12 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
                    <div className="flex items-center gap-2 mb-4 pt-4">
                        <Layout className="size-5 text-emerald-400" />
                        <h3 className="text-sm font-black text-white uppercase tracking-widest">Interface Blueprints</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {data.view_blueprints.map((view, idx) => {
                            const lType = (view.layout_type || "").toLowerCase();
                            const Icon = lType.includes('gauge') ? Gauge : lType.includes('list') ? List : Layout;
                            return (
                                <Card key={idx} className="bg-zinc-950 border border-zinc-800 rounded-2xl group transition-all hover:border-zinc-700 flex flex-col">
                                    <CardHeader className="border-b border-zinc-800/50 bg-white/[0.02] py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                                                <Icon className="size-4 text-emerald-500/80" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-xs text-white font-bold">{view.view_name}</CardTitle>
                                                <p className="text-[9px] text-emerald-500/60 uppercase tracking-widest font-mono mt-0.5">{view.layout_type}</p>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="p-5 flex-1 flex flex-col gap-5">
                                        
                                        <div className="mt-auto space-y-5">
                                            {/* Priority Widgets */}
                                            {view.priority_widgets && view.priority_widgets.length > 0 && (
                                                <div>
                                                    <span className="flex items-center gap-1.5 text-[9px] text-zinc-500 font-bold uppercase tracking-widest mb-2">
                                                        <Activity className="size-3" /> Priority Widgets
                                                    </span>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {view.priority_widgets.map((widget, wIdx) => (
                                                            <span key={wIdx} className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-[10px] text-zinc-300">
                                                                {widget}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Data Sources */}
                                            {view.data_sources && view.data_sources.length > 0 && (
                                                <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-3">
                                                    <div className="flex items-center gap-1.5 mb-2">
                                                        <Database className="size-3 text-emerald-500" />
                                                        <span className="text-[9px] text-emerald-400/80 font-bold uppercase tracking-widest font-mono">SQL Schema Source</span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {view.data_sources.map((ds, dIdx) => (
                                                            <span key={dIdx} className="px-1.5 py-0.5 bg-emerald-900/20 border border-emerald-500/20 rounded text-[9px] text-emerald-300/80 font-mono">
                                                                {ds}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Section 3: System Tokens */}
            {(!isDataMissing && (data.color_palette || data.typography)) && (
                <div className="mt-12 pt-8 border-t border-zinc-800 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
                    <div className="flex items-center gap-2 mb-6">
                        <Terminal className="size-5 text-zinc-500" />
                        <h3 className="text-sm font-black text-white uppercase tracking-widest">Developer Reference System</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Token Board */}
                        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl font-mono text-[10px]">
                            <p className="text-zinc-500 mb-3">{"/* Style Constants */"}</p>
                            {data.typography && (
                                <div className="mb-4 space-y-1">
                                    <p className="text-indigo-400"><span className="text-pink-500">const</span> HEADINGS = <span className="text-green-400">"{data.typography.headings}"</span>;</p>
                                    <p className="text-indigo-400"><span className="text-pink-500">const</span> BODY = <span className="text-green-400">"{data.typography.body}"</span>;</p>
                                </div>
                            )}
                            {data.color_palette && Object.entries(data.color_palette).map(([name, hex]) => (
                                <div key={name} className="flex items-center gap-2 mb-1">
                                    <p className="text-indigo-400"><span className="text-pink-500">const</span> {name.toUpperCase()} = <span className="text-green-400">"{hex}"</span>;</p>
                                    <div className="size-3 rounded-full border border-zinc-700" style={{ backgroundColor: hex }} />
                                </div>
                            ))}
                        </div>

                        {/* Readiness */}
                        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-xl flex flex-col justify-center items-center text-center">
                            <ShieldCheck className="size-8 text-zinc-600 mb-3" />
                            <p className="text-xs font-bold text-white uppercase tracking-widest mb-1">Architecture Compiled</p>
                            <p className="text-[10px] text-zinc-500 font-mono">User flows and view blueprints are ready for Builder extraction.</p>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Legacy Fallback if neither user_flows nor view_blueprints exists */}
            {!isDataMissing && (!data.user_flows && !data.view_blueprints) && (
                <div className="p-8 border border-zinc-800 rounded-xl bg-zinc-900/50 flex flex-col items-center justify-center text-center">
                    <p className="text-xs text-zinc-400 uppercase tracking-widest font-bold">Legacy Design System Detected</p>
                    <p className="text-[10px] text-zinc-500 mt-2 max-w-sm">Please regenerate the UX Architecture to convert visual rules into structural User Flows and View Blueprints.</p>
                </div>
            )}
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

            {uiUXDesign && (
                <AgentActionBar
                  primaryLabel="Validate & Proceed to Builder"
                  onPrimary={() => onProceed?.('UI/UX', 'Builder')}
                  secondaryActions={[
                    {
                      label: '↺ Re-analyze',
                      onClick: () => onReAnalyze?.('UI/UX'),
                      variant: 'default'
                    }
                  ]}
                  hint="Proceeding finalizes design system and opens the Builder sandbox"
                />
            )}
        </div>
    );
}
