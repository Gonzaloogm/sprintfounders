"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Palette, Type, Layout, Terminal, Sparkles, RefreshCw, LockKeyhole } from "lucide-react";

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

export default function UIUXMasterView({ uiUXDesign, productArchitecture, isUIUXing, onRunUIUX, onStop, onSelectAgent }: UIUXMasterViewProps) {
    const hasArch = !!(productArchitecture?.roadmap && productArchitecture.roadmap.length > 0);
    const progress = hasArch ? 100 : 0;

    if (isUIUXing && !uiUXDesign) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center opacity-70 animate-in fade-in zoom-in-95 duration-500 min-h-[400px]">
                <div className="size-16 rounded-2xl bg-[#16161a]/40 border border-white/5 backdrop-blur-md flex items-center justify-center mb-4 shadow-2xl inner-glow">
                    <Sparkles className="size-8 text-primary-brand animate-pulse" />
                </div>
                <h3 className="text-white text-lg font-extrabold mb-2 tracking-tight">Generating Design System...</h3>
                <p className="text-slate-400 text-sm max-w-sm text-center leading-relaxed">
                    The UI/UX Master is curating a premium palette, typography, and component styles tailored to your product.
                </p>
            </div>
        );
    }

    if (progress < 100) {
        return (
            <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 backdrop-blur-md text-white shadow-2xl overflow-hidden relative group inner-glow">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary-brand/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-slate-800 text-slate-500 flex items-center justify-center inner-glow">
                                <LockKeyhole className="size-5" />
                            </div>
                            <div>
                                <CardTitle className="text-xl">Prerequisites Required</CardTitle>
                                <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-widest">Design System Locked</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="py-12 flex flex-col items-center">
                        <div className="size-16 rounded-full bg-slate-800/20 backdrop-blur-sm flex items-center justify-center text-slate-500 mb-6 border border-white/5 shadow-2xl inner-glow">
                            <LockKeyhole className="size-8" />
                        </div>
                        <h4 className="text-lg font-extrabold text-white mb-2 tracking-tight">Design System Prerequisites</h4>
                        <p className="text-sm text-slate-400 max-w-md mx-auto mb-10 text-center leading-relaxed">
                            The UI/UX Master needs a technical blueprint to curate a matching design system. Please complete the architecture phase first.
                        </p>

                        <div className="w-full max-w-sm space-y-6">
                            {/* Progress bar */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Design Readiness</span>
                                    <span className="text-xs font-mono font-bold text-primary-brand">{progress}%</span>
                                </div>
                                <div className="w-full h-2 bg-background-dark/50 rounded-full overflow-hidden border border-white/5">
                                    <div
                                        className="h-full bg-gradient-to-r from-primary-brand to-purple-600 transition-all duration-1000 ease-out"
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Checklist */}
                            <div className="space-y-3 bg-black/40 p-4 rounded-xl border border-white/5 inner-glow">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Pending steps:</p>
                                <div className="flex items-center gap-3">
                                    <div className={`size-5 rounded-full flex items-center justify-center ${hasArch ? 'bg-green-500/20 text-green-500' : 'bg-slate-800 text-slate-600'}`}>
                                        <span className="material-symbols-outlined text-[14px]">{hasArch ? 'check' : 'circle'}</span>
                                    </div>
                                    <span className={`text-sm font-medium ${hasArch ? 'text-slate-200' : 'text-slate-500'}`}>Step 1: Product Architecture</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!uiUXDesign) {
        return (
            <div className="max-w-4xl mx-auto w-full py-12">
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 text-white shadow-2xl relative overflow-hidden inner-glow">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Palette className="size-32" />
                    </div>
                    <CardHeader className="text-center pb-2">
                        <div className="size-16 rounded-2xl bg-primary-brand/10 border border-primary-brand/20 flex items-center justify-center mx-auto mb-4 inner-glow">
                            <Palette className="size-8 text-primary-brand" />
                        </div>
                        <CardTitle className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary-brand to-purple-400 tracking-tighter">
                            UI/UX Master Agent
                        </CardTitle>
                        <p className="text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
                            Transform your product architecture into a high-end design system before building the MVP.
                        </p>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center pt-6 pb-10 space-y-8">
                        {/* Progress Tracker (Unlocked) */}
                        <div className="w-full max-w-md space-y-4">
                            <div className="flex justify-between items-end mb-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Prerequisites</span>
                                <span className="text-xs font-mono font-bold text-primary-brand">100%</span>
                            </div>
                            <div className="w-full bg-background-dark/50 rounded-full h-2 overflow-hidden border border-white/5">
                                <div className="h-full bg-gradient-to-r from-primary-brand to-purple-400 transition-all duration-1000 ease-out w-full" />
                            </div>

                            <div className="space-y-3 pt-2">
                                <div className="flex items-center gap-3">
                                    <div className="size-5 rounded-full flex items-center justify-center bg-green-500/20 text-green-500 border border-green-500/30">
                                        <span className="material-symbols-outlined text-[14px]">check</span>
                                    </div>
                                    <span className="text-sm font-medium text-slate-200">Step 1: Product Architecture</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={onRunUIUX}
                            className="px-10 py-5 bg-primary-brand hover:bg-indigo-500 text-white font-black rounded-2xl shadow-2xl shadow-primary-brand/20 transition-all active:scale-[0.95] flex items-center gap-3 mt-4 uppercase tracking-[0.2em] text-xs relative overflow-hidden group"
                        >
                            <div className="absolute inset-0 bg-white/10 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out"></div>
                            <Sparkles className="size-5 relative z-10" />
                            <span className="relative z-10">Generate Design System</span>
                        </button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-dark pb-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="px-2 py-0.5 rounded bg-primary-brand/20 border border-primary-brand/30 text-[10px] font-black text-primary-brand uppercase tracking-[0.2em] inner-glow">
                            Design System
                        </div>
                        <h2 className="text-white text-3xl font-black tracking-tighter capitalize">{uiUXDesign.theme_name}</h2>
                    </div>
                    <p className="text-slate-400 text-sm italic pr-4 border-l-2 border-primary-brand/40 pl-3 leading-relaxed">
                        {typeof uiUXDesign.layout_rules === 'string' 
                          ? uiUXDesign.layout_rules 
                          : uiUXDesign.layout_rules?.description || JSON.stringify(uiUXDesign.layout_rules)}
                    </p>
                </div>
                <button
                    onClick={onRunUIUX}
                    disabled={isUIUXing}
                    className="flex items-center gap-2 px-4 py-2 bg-[#16161a]/60 border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl text-[10px] font-black transition-all disabled:opacity-50 uppercase tracking-widest inner-glow"
                >
                    <RefreshCw className={`size-3 ${isUIUXing ? 'animate-spin' : ''}`} />
                    Regenerate Design
                </button>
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
                            {Object.entries(uiUXDesign.color_palette).map(([name, hex]) => (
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
                            <p className="text-3xl text-white font-extrabold leading-none tracking-tight" style={{ fontFamily: uiUXDesign.typography.headings }}>
                                {uiUXDesign.typography.headings}
                            </p>
                        </div>
                        <div className="pt-4 border-t border-white/5">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Body Text</p>
                            <p className="text-sm text-slate-300 leading-relaxed font-medium" style={{ fontFamily: uiUXDesign.typography.body }}>
                                {uiUXDesign.typography.body} text for optimal readability across all devices.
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
                                    <button className={`${uiUXDesign.component_specs?.primary_button || uiUXDesign.component_specs?.primary_button_classes} inner-glow shadow-xl`}>
                                        Primary Button
                                    </button>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Secondary Action</p>
                                    <button className={`${uiUXDesign.component_specs?.secondary_button || uiUXDesign.component_specs?.secondary_button_classes} inner-glow shadow-lg`}>
                                        Secondary Button
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Form Inputs</p>
                                    <input
                                        type="text"
                                        className={`${uiUXDesign.component_specs?.input || uiUXDesign.component_specs?.input_classes} inner-glow`}
                                        placeholder="Example input field..."
                                        readOnly
                                        style={{
                                            backgroundColor: uiUXDesign.color_palette.surface,
                                            color: uiUXDesign.color_palette.text,
                                            borderColor: 'rgba(255,255,255,0.05)',
                                            "--placeholder-color": 'rgba(255,255,255,0.3)'
                                        } as any}
                                    />
                                </div>
                                <div
                                    className={`${uiUXDesign.component_specs?.card || uiUXDesign.component_specs?.card_classes} inner-glow border border-white/5 shadow-2xl`}
                                    style={{
                                        backgroundColor: '#16161a',
                                        color: uiUXDesign.color_palette.text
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
                                theme_colors: {JSON.stringify(uiUXDesign.color_palette).substring(0, 100)}...
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Success Status Indicator */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-white/5 mt-4 animate-in fade-in zoom-in-95 duration-500">
                 <div className="size-12 rounded-full bg-white flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(255,255,255,0.3)] inner-glow border border-white/20">
                    <Sparkles className="size-7 text-black" />
                 </div>
                 <p className="text-white text-lg font-black tracking-tight text-center uppercase">Design System Curated • Visual Specs Locked</p>
                 <p className="text-[10px] text-slate-500 uppercase tracking-[0.3em] font-black mt-2 text-center">
                    Select MVP Builder in Sidebar to proceed
                 </p>
            </div>
        </div>
    );
}

function ShieldCheck({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    );
}
