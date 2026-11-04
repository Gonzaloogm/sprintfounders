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
    onRunBuild: (phase?: number) => void;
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
    const isSuccess = (builderData?.status as any) === "success" || (builderData?.status as any) === "complete";
    const suggestions = builderData?.suggestions || [];
    
    // Phased building logic
    const currentPhase = (builderData as any)?.current_phase || 0;
    const totalPhases = 5;
    const phaseNames = [
        "Project Structure",
        "Backend Core", 
        "Backend API",
        "Frontend Core",
        "Frontend Features"
    ];

    // Set first file as active if none selected
    React.useEffect(() => {
        if (hasResults && !activeFile) {
            const first = Object.keys(files)[0];
            setActiveFile(first);
        }
    }, [hasResults, files, activeFile]);

    return (
        <div className="w-full h-[calc(100vh-140px)] flex flex-col space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 font-sans">
            <div className="flex items-center justify-between shrink-0">
                <div className="flex gap-4 items-center">
                    <span className={`text-[10px] font-mono px-3 py-1 rounded-md border uppercase tracking-widest flex items-center gap-2 ${hasResults ? 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20' : 'text-slate-500 bg-[#16161a]/60 border-white/5'}`}>
                        <div className={`size-1.5 rounded-full ${hasResults ? 'bg-indigo-400' : 'bg-slate-600'}`} />
                        {hasResults ? "System Live • Enterprise Build" : "Engine Standby"}
                    </span>
                    {isBuilding && (
                        <span className="text-[10px] font-mono px-3 py-1 rounded-md border border-amber-500/20 bg-amber-500/10 text-amber-500 uppercase tracking-widest flex items-center gap-2">
                            <Loader2 className="size-3 animate-spin" />
                            Provisioning Stack
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    {currentPhase >= totalPhases && (
                         <button
                            onClick={onRunNextPhase}
                            disabled={isBuilding}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-black rounded-lg transition-all flex items-center gap-2 uppercase tracking-widest shadow-none active:scale-95"
                        >
                            <SkipForward className="size-4" />
                            MVP Complete — View Next Steps
                        </button>
                    )}
                </div>
            </div>

            {hasResults || currentPhase > 0 ? (
                <div className="flex-1 min-h-0 bg-[#030303]/20 border border-white/5 rounded-2xl overflow-hidden flex">
                    {/* Left panel — Explorer */}
                    <div className="w-80 shrink-0 border-r border-white/[0.06] flex flex-col overflow-hidden bg-black/40">
                        
                        {/* Phase progress bar */}
                        <div className="px-4 py-4 border-b border-white/[0.06] bg-[#030303]/40">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-bold text-white/70 uppercase tracking-widest">
                                    {currentPhase > 0 
                                        ? `Phase ${currentPhase}/${totalPhases}: ${phaseNames[currentPhase-1]}`
                                        : 'Ready to build'
                                    }
                                </span>
                                <span className="text-[10px] font-mono text-white/40">
                                    {Object.keys(files).length} files
                                </span>
                            </div>
                            <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                                    style={{ width: `${(currentPhase / totalPhases) * 100}%` }}
                                />
                            </div>
                            <div className="flex gap-1 mt-2">
                                {Array.from({length: totalPhases}).map((_, i) => (
                                    <div key={i} 
                                         className={`flex-1 h-0.5 rounded-full transition-colors ${i < currentPhase ? 'bg-indigo-500' : i === currentPhase && isBuilding ? 'bg-indigo-500/40 animate-pulse' : 'bg-white/[0.06]'}`} 
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Build phase button */}
                        <div className="px-4 py-3 border-b border-white/[0.06] bg-[#030303]/20">
                            {currentPhase < totalPhases ? (
                                <button
                                    onClick={() => onRunBuild?.(currentPhase + 1)}
                                    disabled={isBuilding}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:bg-indigo-600/20 disabled:cursor-not-allowed text-white font-black rounded-lg transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-[10px]"
                                >
                                    {isBuilding 
                                        ? <><Loader2 className="size-3 animate-spin" /> Building Phase {currentPhase + 1}...</>
                                        : currentPhase === 0 
                                        ? 'START BUILD — Phase 1: Project Structure'
                                        : `CONTINUE — Phase ${currentPhase + 1}: ${phaseNames[currentPhase]}`
                                    }
                                </button>
                            ) : (
                                <div className="text-emerald-400 text-[10px] uppercase tracking-widest font-black text-center py-2 flex items-center justify-center gap-2">
                                    <Check className="size-3" /> All 5 phases complete
                                </div>
                            )}
                        </div>

                        {/* Explorer header */}
                        <div className="px-4 py-3 border-b border-white/[0.06] shrink-0 flex items-center justify-between">
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 flex items-center gap-2"><Library className="size-3" /> File Explorer</p>
                        </div>
                        
                        {/* File list — scrollable */}
                        <div className="flex-1 overflow-y-auto min-h-0 p-2 custom-scrollbar">
                            <FileTree 
                                files={files} 
                                activeFile={activeFile || ""} 
                                onFileSelect={setActiveFile} 
                            />
                        </div>
                        
                        {/* Dependencies — fixed at bottom */}
                        <div className="shrink-0 border-t border-white/[0.06] p-3 bg-black/60 max-h-48 overflow-y-auto custom-scrollbar">
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-3 px-1">Dependencies</p>
                            <PackageSystem 
                                dependencies={Object.keys(files).filter(f => f.includes('requirements.txt') || f.includes('package.json')).length > 0 ? ["fastapi", "nextjs", "pydantic", "sqlalchemy", "tailwind", "obsidian-ui"] : ["fastapi", "pydantic", "sqlalchemy"]} 
                            />
                        </div>
                    </div>

                    {/* Right panel — Code viewer */}
                    <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#030303]/80 backdrop-blur-2xl">
                        {/* File tab bar */}
                        <div className="shrink-0 border-b border-white/[0.06] flex items-center px-4 h-12 gap-2 bg-black/20">
                            <FileCode className="size-4 text-indigo-400" />
                            <span className="text-xs font-mono text-slate-300 tracking-tight">{activeFile || "Select a file"}</span>
                        </div>
                        
                        {/* Code content — scrollable */}
                        <div className="flex-1 overflow-auto p-6 custom-scrollbar relative">
                            <pre className="text-[13px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap break-words selection:bg-indigo-500/30 selection:text-indigo-200">
                                {activeFile ? files[activeFile] : "// No file selected"}
                            </pre>
                            <div className="absolute top-0 right-0 w-32 h-full pointer-events-none" />
                            <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-[#030303] to-transparent pointer-events-none" />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center max-w-3xl mx-auto w-full py-12">
                    <Card className="w-full bg-[#030303]/80 backdrop-blur-2xl border border-white/5 rounded-2xl shadow-2xl p-12 flex flex-col items-center text-center overflow-hidden relative">
                         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
                         
                         <div className="size-20 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-8 inner-glow border border-indigo-500/20">
                            <Terminal className="size-10" />
                        </div>
                        
                        <h4 className="text-2xl font-black text-white mb-4 tracking-tight uppercase">Ready for Deployment</h4>
                        <p className="text-slate-400 max-w-md mb-12 leading-relaxed">
                            Prerequisites satisfied. The Build Agent will construct your MVP in 5 distinct phases.
                        </p>

                        <button
                            onClick={() => onRunBuild?.(1)}
                            disabled={isBuilding}
                            className="px-12 py-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all active:scale-95 flex items-center gap-4 group uppercase tracking-[0.2em] text-xs shadow-none w-full justify-center max-w-sm"
                        >
                            {isBuilding ? <Loader2 className="animate-spin size-5" /> : <Rocket className="size-5" />}
                            {isBuilding ? "Initializing..." : "START BUILD — PHASE 1"}
                        </button>
                    </Card>
                </div>
            )}
        </div>
    );
}
