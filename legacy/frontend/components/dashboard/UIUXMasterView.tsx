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

// Normalize different possible data structures
const normalizeUIUX = (data: any) => {
    if (!data) return null;
    // If it has user_journey_maps or interface_blueprints/view_blueprints, it's new format
    if (data.user_journey_maps || data.interface_blueprints || data.view_blueprints) return data;
    // If it's wrapped
    if (data.ui_ux_design) return data.ui_ux_design;
    // Old format — return as-is, component will show legacy warning
    return data;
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
    const normalizedData = normalizeUIUX(uiUXDesign);
    const data = normalizedData || defaultUIUXDesign;
    const isDataMissing = !normalizedData;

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
                        {data.user_flows.map((flow: any, idx: number) => (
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
                                        {flow.happy_path && flow.happy_path.map((step: any, sIdx: number) => (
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

                    <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
                        {data.view_blueprints.map((blueprint: any, i: number) => (
                            <div key={i} 
                                 className="border border-white/[0.08] rounded-xl overflow-hidden flex flex-col animate-fade-in-up"
                                 style={{ animationDelay: `${i * 60}ms` }}>
                              
                              {/* Blueprint header */}
                              <div className="px-5 py-4 border-b border-white/[0.06] bg-white/[0.02] flex items-start gap-3">
                                <div className="size-8 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0 mt-0.5">
                                  <span className="text-xs text-white/40">
                                    {blueprint.layout_type === 'LAYOUT' ? '⊞' : 
                                     blueprint.layout_type === 'LIST' ? '☰' : '◎'}
                                  </span>
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-white truncate">
                                    {blueprint.view_name}
                                  </p>
                                  <p className="text-[10px] text-white/30 uppercase tracking-widest font-mono">
                                    {blueprint.layout_type}
                                  </p>
                                </div>
                              </div>

                              {/* Priority widgets */}
                              {blueprint.priority_widgets?.length > 0 && (
                                <div className="px-5 py-4 flex-1">
                                  <p className="text-[9px] text-white/25 uppercase tracking-widest font-mono mb-3 flex items-center gap-2">
                                    <span>⚡</span> Priority Widgets
                                  </p>
                                  <div className="space-y-1.5">
                                    {blueprint.priority_widgets.slice(0, 5).map(
                                      (widget: string, j: number) => (
                                        <div key={j} className="text-[11px] text-white/60 py-1.5 px-3 bg-white/[0.03] rounded-lg leading-snug">
                                          {widget}
                                        </div>
                                      )
                                    )}
                                    {blueprint.priority_widgets.length > 5 && (
                                      <p className="text-[10px] text-white/25 px-3">
                                        +{blueprint.priority_widgets.length - 5} more
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* SQL Schema source */}
                              {blueprint.data_sources?.length > 0 && (
                                <div className="px-5 py-3 border-t border-white/[0.06] bg-white/[0.02]">
                                  <p className="text-[9px] text-emerald-500/50 uppercase tracking-widest font-mono mb-2 flex items-center gap-1.5">
                                    <span>⬡</span> SQL Schema Source
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {blueprint.data_sources.slice(0, 4).map(
                                      (sql: string, k: number) => (
                                        <span key={k} className="text-[9px] font-mono px-2 py-1 rounded bg-emerald-500/5 text-emerald-400/60 border border-emerald-500/10">
                                          {sql.length > 30 ? sql.slice(0, 30) + '...' : sql}
                                        </span>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                        ))}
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
                                    <p className="text-indigo-400"><span className="text-pink-500">const</span> {name.toUpperCase()} = <span className="text-green-400">"{hex as string}"</span>;</p>
                                    <div className="size-3 rounded-full border border-zinc-700" style={{ backgroundColor: hex as string }} />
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
