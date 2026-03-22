"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Palette, Type, Layout, Terminal, Sparkles, RefreshCw, LockKeyhole, Check, Circle, ShieldCheck } from "lucide-react";

interface UIUXDesign {
    theme_name: string;
    concept: string;
    color_palette: Record<string, string>;
    typography: Record<string, string>;
    component_specs: Record<string, string>;
    tailwind_tokens: Record<string, any>;
    layout_rules: any;
}

interface UIUXMasterViewProps {
    uiUXDesign?: UIUXDesign;
    productArchitecture?: any;
    isUIUXing: boolean;
    onRunUIUX: () => void;
    onStop: () => void;
    onSelectAgent: (name: string) => void;
}

const defaultUIUXDesign: UIUXDesign = {
    theme_name: "Default Enterprise",
    concept: "Premium professional aesthetic with high-fidelity glassmorphism and obsidian depth.",
    color_palette: {
        background: "#030303",
        surface: "#16161a",
        primary: "#6366f1",
        text: "#ffffff"
    },
    typography: {
        headings: "Inter",
        body: "Inter"
    },
    component_specs: {
        primary_button: "bg-indigo-600 px-6 py-2 rounded-lg text-white font-bold",
        secondary_button: "bg-white/5 px-6 py-2 rounded-lg text-white font-bold",
        input: "bg-black/40 border border-white/10 px-4 py-2 rounded-lg",
        card: "bg-[#16161a] border border-white/5 p-6 rounded-2xl"
    },
    tailwind_tokens: {},
    layout_rules: "Standard enterprise grid with focus on spacing and accessibility."
};

export default function UIUXMasterView({ uiUXDesign, productArchitecture, isUIUXing, onRunUIUX, onStop, onSelectAgent }: UIUXMasterViewProps) {
    const hasArch = !!(productArchitecture?.roadmap && productArchitecture.roadmap.length > 0);
    const data = uiUXDesign || defaultUIUXDesign;
    const isDataMissing = !uiUXDesign;

    return (
        <div className="max-w-5xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-16 font-sans">
            {!hasArch ? (
                <div className="flex flex-col items-center justify-center p-8 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl animate-in fade-in duration-500 mb-6 font-sans">
                    <div className="size-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4">
                        <LockKeyhole className="size-6 text-indigo-500" />
                    </div>
                    <h3 className="text-white text-sm font-bold uppercase tracking-widest mb-2 font-display">Design Architecture Locked</h3>
                    <p className="text-white/40 text-[10px] uppercase tracking-tighter mb-6 text-center max-w-md">The UI/UX Master needs an architectural blueprint before generating visual specifications.</p>
                </div>
            ) : isDataMissing && (
                <div className="flex flex-col items-center justify-center p-12 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl animate-in fade-in duration-500 mb-6 font-sans text-center relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
                    <div className="size-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 shadow-2xl shadow-indigo-500/10 transition-transform group-hover:scale-110">
                        <Palette className="size-8 text-indigo-500" />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-3 tracking-tight uppercase">UI/UX Master Engagement</h2>
                    <p className="text-white/40 text-xs max-w-md mb-10 leading-relaxed font-medium">Transform your technical blueprint into a high-end design system with obsidian tokens and premium typography.</p>
                    
                    {isUIUXing ? (
                        <button
                            onClick={onStop}
                            className="h-12 px-8 bg-red-600/10 border border-red-500/30 text-red-500 font-bold rounded-xl transition-all flex items-center gap-3 text-[10px] uppercase tracking-widest"
                        >
                            <RefreshCw className="size-4 animate-spin" />
                            Halting Generation...
                        </button>
                    ) : (
                        <button
                            onClick={onRunUIUX}
                            className="h-14 px-10 bg-indigo-600 text-white font-black rounded-xl shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] font-data group"
                        >
                            <Sparkles className="size-5 group-hover:rotate-12 transition-transform" />
                            Generate Design System
                        </button>
                    )}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-dark pb-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="px-2 py-0.5 rounded bg-primary-brand/20 border border-primary-brand/30 text-[10px] font-black text-primary-brand uppercase tracking-[0.2em] inner-glow">
                            Design System {isDataMissing && "(Default)"}
                        </div>
                        <h2 className="text-white text-3xl font-black tracking-tighter capitalize">{data.theme_name}</h2>
                    </div>
                    <p className="text-slate-400 text-sm italic pr-4 border-l-2 border-primary-brand/40 pl-3 leading-relaxed">
                        {typeof data.layout_rules === 'string' 
                          ? data.layout_rules 
                          : data.layout_rules?.description || JSON.stringify(data.layout_rules)}
                    </p>
                </div>
                {!isDataMissing && (
                    <button
                        onClick={onRunUIUX}
                        disabled={isUIUXing}
                        className="flex items-center gap-2 px-4 py-2 bg-[#16161a]/60 border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl text-[10px] font-black transition-all disabled:opacity-50 uppercase tracking-widest inner-glow"
                    >
                        <RefreshCw className={`size-3 ${isUIUXing ? 'animate-spin' : ''}`} />
                        Regenerate Design
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Color Palette */}
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 md:col-span-2 overflow-hidden group inner-glow shadow-2xl">
                    <CardHeader className="border-b border-white/5 bg-white/5">
                        <div className="flex items-center gap-2">
                            <Palette className="size-4 text-primary-brand" />
                            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Color Palette</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4">
                            {Object.entries(data.color_palette).map(([name, hex]) => (
                                <div key={name} className="flex flex-col border-r border-b border-white/5 last:border-r-0">
                                    <div
                                        className="h-24 w-full transition-transform duration-500 group-hover:scale-105"
                                        style={{ backgroundColor: hex }}
                                    />
                                    <div className="p-3 bg-black/40">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">{name}</p>
                                        <p className="text-xs font-mono text-white select-all">{hex.toUpperCase()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Typography */}
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 inner-glow shadow-2xl">
                    <CardHeader className="border-b border-white/5 bg-white/5">
                        <div className="flex items-center gap-2">
                            <Type className="size-4 text-primary-brand" />
                            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Typography</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Headings</p>
                            <p className="text-3xl text-white font-extrabold leading-none tracking-tight" style={{ fontFamily: data.typography.headings }}>
                                {data.typography.headings}
                            </p>
                        </div>
                        <div className="pt-4 border-t border-white/5">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Body Text</p>
                            <p className="text-sm text-slate-300 leading-relaxed font-medium" style={{ fontFamily: data.typography.body }}>
                                {data.typography.body} text for optimal readability across all devices.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Component Previews */}
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 md:col-span-3 inner-glow shadow-2xl">
                    <CardHeader className="border-b border-white/5 bg-white/5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Layout className="size-4 text-primary-brand" />
                                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Design Tokens (Tailwind Enforcement)</CardTitle>
                            </div>
                            <Terminal className="size-4 text-slate-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Primary Action</p>
                                    <button className={`${data.component_specs?.primary_button || data.component_specs?.primary_button_classes} inner-glow shadow-xl`}>
                                        Primary Button
                                    </button>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Secondary Action</p>
                                    <button className={`${data.component_specs?.secondary_button || data.component_specs?.secondary_button_classes} inner-glow shadow-lg`}>
                                        Secondary Button
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Form Inputs</p>
                                    <input
                                        type="text"
                                        className={`${data.component_specs?.input || data.component_specs?.input_classes} inner-glow`}
                                        placeholder="Example input field..."
                                        readOnly
                                        style={{
                                            backgroundColor: data.color_palette.surface,
                                            color: data.color_palette.text,
                                            borderColor: 'rgba(255,255,255,0.05)',
                                            "--placeholder-color": 'rgba(255,255,255,0.3)'
                                        } as any}
                                    />
                                </div>
                                <div
                                    className={`${data.component_specs?.card || data.component_specs?.card_classes} inner-glow border border-white/5 shadow-2xl`}
                                    style={{
                                        backgroundColor: '#16161a',
                                        color: data.color_palette.text
                                    }}
                                >
                                    <h4 className="font-extrabold text-sm mb-1 tracking-tight" style={{ color: 'white' }}>Interactive Card</h4>
                                    <p className="text-xs opacity-70 leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>This is how cards will appear in your MVP.</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-white/5">
                            <div className="flex items-center gap-2 mb-4">
                                <ShieldCheck className="size-4 text-accent-cyan" />
                                <p className="text-[10px] font-black text-accent-cyan uppercase tracking-widest">Builder Enforcement Active</p>
                            </div>
                            <p className="text-[11px] text-slate-500 font-mono leading-relaxed bg-[#0a0a0c] p-4 rounded-lg border border-white/5 inner-glow">
                                &lt;!-- Design tokens are shared with the MVP Builder Agent. --&gt;<br />
                                theme_colors: {JSON.stringify(data.color_palette).substring(0, 100)}...
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Success Status Indicator */}
            {!isDataMissing && (
                <div className="flex flex-col items-center justify-center pt-8 border-t border-white/5 mt-4 animate-in fade-in zoom-in-95 duration-500">
                    <div className="size-12 rounded-full bg-white flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(255,255,255,0.3)] inner-glow border border-white/20">
                        <Sparkles className="size-7 text-black" />
                    </div>
                    <p className="text-white text-lg font-black tracking-tight text-center uppercase">Design System Curated • Visual Specs Locked</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-[0.3em] font-black mt-2 text-center">
                        Select MVP Builder in Sidebar to proceed
                    </p>
                </div>
            )}
        </div>
    );
}

