import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2, Lock, Terminal, Box, FileCode, Search, Library, Check, SkipForward, X, Send, Rocket } from "lucide-react";
import FileTree from "./FileTree";
import PackageSystem from "./PackageSystem";

interface BuilderData {
    files?: Record<string, string>;
    status?: "success" | "failed";
    live_url?: string;
    suggestions?: string[];
    current_phase_index?: number;
}

interface MVPBuilderViewProps {
    workspaceId: string;
    builderData?: BuilderData;
    roadmap?: {
        phase_name: string;
        duration: string;
        key_tasks: string[];
    }[];
    uiUXDesign?: any;
    isBuilding: boolean;
    onRunBuild: () => void;
    onFixBuild?: () => void;
    onRunIteration: (prompt: string) => void;
    onRunNextPhase: () => void;
    onStop: () => void;
}

export default function MVPBuilderView({
    workspaceId,
    builderData,
    roadmap,
    uiUXDesign,
    isBuilding,
    onRunBuild,
    onFixBuild,
    onRunIteration,
    onRunNextPhase,
    onStop
}: MVPBuilderViewProps) {
    const [iterationPrompt, setIterationPrompt] = React.useState("");
    const [activeFile, setActiveFile] = React.useState<string | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
    const [sidebarWidth, setSidebarWidth] = React.useState(300);
    const [isDragging, setIsDragging] = React.useState(false);
    const [isCommandHubOpen, setIsCommandHubOpen] = React.useState(false);

    // Draggable Divider Logic
    const startResizing = React.useCallback((e: React.MouseEvent) => {
        setIsDragging(true);
        e.preventDefault();
    }, []);

    const stopResizing = React.useCallback(() => {
        setIsDragging(false);
    }, []);

    const resize = React.useCallback((e: MouseEvent) => {
        if (isDragging) {
            const newWidth = e.clientX - 64; // Account for SidebarNav (approx 64px)
            if (newWidth > 150 && newWidth < 600) {
                setSidebarWidth(newWidth);
            }
        }
    }, [isDragging]);

    React.useEffect(() => {
        if (isDragging) {
            window.addEventListener("mousemove", resize);
            window.addEventListener("mouseup", stopResizing);
        }
        return () => {
            window.removeEventListener("mousemove", resize);
            window.removeEventListener("mouseup", stopResizing);
        };
    }, [isDragging, resize, stopResizing]);
    
    const files = builderData?.files || {};
    const hasResults = Object.keys(files).length > 0;
    const isSuccess = builderData?.status === "success";
    const suggestions = builderData?.suggestions || [];
    const currentPhaseIndex = builderData?.current_phase_index || 0;
    const nextPhase = roadmap && currentPhaseIndex < roadmap.length ? roadmap[currentPhaseIndex] : null;

    const hasArch = !!(roadmap && roadmap.length > 0);
    const hasUI = !!(uiUXDesign?.theme_name);
    const progress = (hasArch ? 50 : 0) + (hasUI ? 50 : 0);

    // Set first file as active if none selected
    React.useEffect(() => {
        if (hasResults && !activeFile) {
            const first = Object.keys(files)[0];
            setActiveFile(first);
        }
    }, [hasResults, files, activeFile]);

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 font-sans">
            {progress < 100 && !hasResults && (
                <div className="flex flex-col items-center justify-center p-8 bg-amber-500/5 border border-amber-500/10 rounded-2xl animate-in fade-in duration-500 mb-6 font-sans">
                    <div className="size-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4">
                        <Lock className="size-6 text-amber-500" />
                    </div>
                    <h3 className="text-white text-sm font-bold uppercase tracking-widest mb-2 font-display">Development Pipeline Locked</h3>
                    <p className="text-white/40 text-[10px] uppercase tracking-tighter mb-6 text-center max-w-md">The engine requires a validated technical blueprint and design system before initialization.</p>
                </div>
            )}
            <div className="flex items-center justify-between mb-2">
                <div className="flex gap-4 items-center">
                    <button 
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"
                        title="Toggle Sidebar"
                    >
                        <Library className="size-4" />
                    </button>
                    <span className={`text-[10px] font-mono px-3 py-1 rounded-md border uppercase tracking-widest flex items-center gap-2 ${hasResults ? 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20' : 'text-slate-500 bg-[#16161a]/60 border-white/5'}`}>
                        <div className={`size-1.5 rounded-full ${hasResults ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'}`} />
                        {hasResults ? "System Live • Enterprise Build" : "Engine Standby"}
                    </span>
                    {isBuilding && (
                        <span className="text-[10px] font-mono px-3 py-1 rounded-md border border-amber-500/20 bg-amber-500/10 text-amber-500 uppercase tracking-widest flex items-center gap-2">
                            <Loader2 className="size-3 animate-spin" />
                            Provisioning Modular Stack
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setIsCommandHubOpen(!isCommandHubOpen)}
                        className={`px-4 py-2 border rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${isCommandHubOpen ? 'bg-amber-500 text-black border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]' : 'bg-black/40 text-slate-400 border-white/5 hover:border-white/10'}`}
                    >
                        <Terminal className="size-3" />
                        Command Hub
                    </button>
                    {isSuccess && nextPhase && (
                         <button
                            onClick={onRunNextPhase}
                            disabled={isBuilding}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-black rounded-lg transition-all flex items-center gap-2 uppercase tracking-widest shadow-lg shadow-indigo-600/20 active:scale-95"
                        >
                            <SkipForward className="size-4" />
                            Execute Phase {currentPhaseIndex + 1}
                        </button>
                    )}
                </div>
            </div>

            {hasResults ? (
                <div 
                    className="flex h-[calc(100vh-220px)] relative overflow-hidden bg-[#030303]/20 rounded-2xl border border-white/5"
                    style={{ cursor: isDragging ? 'col-resize' : 'default' }}
                >
                    {/* Unified Left Sidebar */}
                    {isSidebarOpen && (
                        <>
                            <div 
                                className="flex flex-col gap-6 animate-in slide-in-from-left duration-300"
                                style={{ width: sidebarWidth }}
                            >
                            <div className="flex-1 bg-[#030303]/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
                                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Explorer</span>
                                </div>
                                <div className="flex-1 overflow-auto p-2">
                                    <FileTree 
                                        files={files} 
                                        activeFile={activeFile || ""} 
                                        onFileSelect={setActiveFile} 
                                    />
                                </div>
                            </div>
                            <div className="h-64 bg-[#030303]/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
                                <div className="p-4 border-b border-white/5">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dependencies</span>
                                </div>
                                <div className="flex-1 overflow-auto p-2">
                                    <PackageSystem 
                                        dependencies={Object.keys(files).filter(f => f.includes('requirements.txt') || f.includes('package.json')).length > 0 ? ["fastapi", "nextjs", "pydantic", "sqlalchemy", "tailwind", "obsidian-ui"] : ["fastapi", "pydantic", "sqlalchemy"]} 
                                    />
                                </div>
                            </div>
                        </div>
                        {/* Draggable Divider Handle */}
                        <div 
                            onMouseDown={startResizing}
                            className={`w-1.5 h-full cursor-col-resize hover:bg-indigo-500/30 transition-colors flex items-center justify-center group relative z-10 ${isDragging ? 'bg-indigo-500/50' : 'bg-transparent'}`}
                        >
                            <div className="w-px h-8 bg-white/10 group-hover:bg-indigo-500/50" />
                        </div>
                        </>
                    )}

                    {/* Main IDE Workspace */}
                    <div className="flex-1 min-w-0 bg-[#030303]/80 backdrop-blur-2xl border border-white/5 rounded-2xl overflow-hidden flex flex-col inner-glow shadow-2xl transition-all duration-300">
                        <div className="h-12 border-b border-white/5 flex items-center justify-between px-6 bg-black/20">
                            <div className="flex items-center gap-3">
                                <FileCode className="size-4 text-indigo-400" />
                                <span className="text-xs font-mono text-slate-300 tracking-tight">{activeFile || "Select a file"}</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-[9px] font-mono text-slate-600 uppercase tracking-[0.2em] font-bold">Source Control • High-Fi</span>
                                <div className="size-2 rounded-full bg-emerald-500/50 animate-pulse border border-emerald-500/20" />
                            </div>
                        </div>
                        <div className="flex-1 overflow-auto relative group custom-scrollbar bg-black/40">
                            <pre className="p-8 text-[13px] font-mono text-slate-300 leading-relaxed selection:bg-indigo-500/30 selection:text-indigo-200 min-h-full">
                                {activeFile ? files[activeFile] : "// No file selected"}
                            </pre>
                            
                            {/* Visual artifacts of code focus */}
                            <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-indigo-500/[0.02] to-transparent pointer-events-none" />
                            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#030303] to-transparent pointer-events-none" />
                        </div>
                    </div>

                    {/* Floating Command Hub (Drawer Style) */}
                    {isCommandHubOpen && (
                        <div className="absolute right-0 top-0 bottom-0 w-[400px] z-20 animate-in slide-in-from-right duration-300 shadow-[-20px_0_50px_rgba(0,0,0,0.5)]">
                            <div className="h-full bg-[#050505]/95 backdrop-blur-2xl border-l border-white/10 flex flex-col shadow-2xl">
                                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                                    <div className="flex items-center gap-3">
                                        <div className="size-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                                            <Terminal className="size-4" />
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Command Hub</h4>
                                            <p className="text-[8px] text-slate-500 font-mono uppercase tracking-[0.1em] mt-0.5">Lead Engineer Agent active</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => setIsCommandHubOpen(false)}
                                        className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-colors"
                                    >
                                        <X className="size-4" />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-auto p-6 space-y-4">
                                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 text-[11px] text-slate-400 font-mono leading-relaxed italic">
                                        &gt; System is initialized.
                                        <br />
                                        &gt; Awaiting your architectural directives...
                                    </div>
                                    {/* Additional suggestions or status could go here */}
                                    <div className="space-y-2">
                                        {suggestions.map((s, idx) => (
                                            <button 
                                                key={idx}
                                                onClick={() => setIterationPrompt(s)}
                                                className="w-full p-3 text-left text-[10px] text-slate-500 hover:text-white bg-black/40 hover:bg-white/5 border border-white/5 rounded-lg transition-all uppercase tracking-widest font-bold"
                                            >
                                                + {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-6 border-t border-white/5 bg-black/60">
                                    <div className="relative group mb-4">
                                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                                            <Search className="size-4 text-slate-600 group-focus-within:text-amber-500 transition-colors" />
                                        </div>
                                        <textarea 
                                            value={iterationPrompt}
                                            onChange={(e) => setIterationPrompt(e.target.value)}
                                            rows={3}
                                            placeholder="Request architectural changes or feature implementations..."
                                            className="w-full bg-black/40 border border-white/5 rounded-xl py-4 pl-12 pr-4 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50 transition-all resize-none inner-glow"
                                        />
                                    </div>
                                    <button 
                                        disabled={!iterationPrompt.trim() || isBuilding}
                                        onClick={() => {
                                            onRunIteration(iterationPrompt);
                                            setIterationPrompt("");
                                        }}
                                        className="w-full py-4 bg-amber-600 hover:bg-amber-500 disabled:opacity-30 text-white font-black rounded-xl transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] shadow-xl shadow-amber-900/20"
                                    >
                                        {isBuilding ? <Loader2 className="animate-spin size-4" /> : <Send className="size-4" />}
                                        Execute Directive
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="max-w-4xl mx-auto py-12">
                    <Card className="bg-[#030303]/80 backdrop-blur-2xl border border-white/5 rounded-2xl shadow-2xl p-12 flex flex-col items-center text-center overflow-hidden relative">
                         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent animate-pulse" />
                         
                         <div className="size-20 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-8 inner-glow border border-amber-500/20">
                            <Terminal className="size-10" />
                        </div>
                        
                        <h4 className="text-2xl font-black text-white mb-4 tracking-tight uppercase">Ready for Deployment</h4>
                        <p className="text-slate-400 max-w-lg mb-12 leading-relaxed">
                            Prerequisites satisfied. The Lead Engineer Agent is ready to scaffold your Enterprise-Grade modular project structure.
                        </p>

                        <button
                            onClick={onRunBuild}
                            disabled={isBuilding}
                            className="px-12 py-6 bg-amber-600 hover:bg-amber-500 text-white font-black rounded-2xl transition-all active:scale-95 flex items-center gap-4 group uppercase tracking-[0.3em] text-xs shadow-2xl shadow-amber-900/40"
                        >
                            {isBuilding ? <Loader2 className="animate-spin size-5" /> : <Rocket className="size-5" />}
                            {isBuilding ? "Scaffolding Architecture..." : "Initialize High-Fi Build"}
                        </button>
                        
                        <div className="mt-12 grid grid-cols-3 gap-8 w-full border-t border-white/5 pt-12">
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-white">Next.js 14</p>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Frontend</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-white">FastAPI</p>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Backend</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-white">PostgreSQL</p>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Persistence</p>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
