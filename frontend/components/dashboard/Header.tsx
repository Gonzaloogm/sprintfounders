"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Rocket, Copy, Download, Plus, Activity, RotateCw, ShieldCheck, AlertCircle } from 'lucide-react';
import { useEffect } from 'react';

interface HeaderProps {
    name?: string;
    activeAgentName?: string;
    activeTab?: string;
    isBusy?: boolean;
    onChangeTab?: (tab: string) => void;
    onUpdateName?: (newName: string) => void;
    onCopy?: () => void;
    onExportBusinessReport?: () => void;
    onExportAIContext?: () => void;
}

export default function Header({
    name,
    activeAgentName = "Dashboard",
    activeTab = 'sprint_board',
    isBusy = false,
    onChangeTab,
    onUpdateName,
    onCopy,
    onExportBusinessReport,
    onExportAIContext
}: HeaderProps) {
    const router = useRouter();
    const [isCreating, setIsCreating] = useState(false);

    // Inline editing state
    const [isEditing, setIsEditing] = useState(false);
    const [tempName, setTempName] = useState(name || "Unnamed Project");
    
    // Pulse State
    const [pulseStatus, setPulseStatus] = useState<'nominal' | 'syncing' | 'offline'>('nominal');

    useEffect(() => {
        const checkHealth = async () => {
            setPulseStatus('syncing');
            try {
                // We use the workspaces list to verify connectivity
                const res = await fetch("http://localhost:8000/api/v1/workspaces");
                if (res.ok) {
                    setTimeout(() => setPulseStatus('nominal'), 800);
                } else {
                    setPulseStatus('offline');
                }
            } catch (err) {
                setPulseStatus('offline');
            }
        };

        const interval = setInterval(checkHealth, 5000); // Poll every 5s
        checkHealth(); // Initial check

        return () => clearInterval(interval);
    }, []);

    const handleCreateSprint = async () => {
        setIsCreating(true);
        const API_BASE = "http://localhost:8000";
        try {
            const res = await fetch(`${API_BASE}/api/v1/workspaces`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: "Unnamed Project", raw_idea: null, current_phase: "RESEARCH" }),
            });
            if (res.ok) {
                const data = await res.json();
                router.push(`/workspace/${data.id}`);
            } else {
                console.error("Failed to create workspace");
                setIsCreating(false);
            }
        } catch (error) {
            console.error("Error creating workspace:", error);
            setIsCreating(false);
        }
    };

    return (
        <header className="flex items-center justify-between whitespace-nowrap border-b border-white/[0.05] bg-[#030303]/40 backdrop-blur-2xl pr-6 pl-[70px] py-1 shrink-0 z-30 sticky top-0 h-10">
            <div className="flex items-center gap-4 min-w-0">
                {/* Logo & Brand */}
                <Link href="/dashboard" className="flex items-center gap-2 text-white group hover:opacity-80 transition-opacity">
                    <div className="size-6 flex items-center justify-center rounded bg-white/[0.03] border border-white/10 shadow-[0_0_10px_rgba(99,102,241,0.1)] group-hover:scale-110 transition-transform">
                        <Rocket className="size-3 text-primary-brand" />
                    </div>
                    <h2 className="text-white text-[10px] font-black tracking-tight font-display uppercase italic text-primary-brand">
                        SprintFounders
                    </h2>
                </Link>

                <div className="h-4 w-px bg-white/10 mx-1" />

                {/* Project Name & Status Inline */}
                <div className="flex items-center gap-3 min-w-0">
                    {isEditing ? (
                        <input
                            type="text"
                            autoFocus
                            className="bg-transparent border-b border-[#0070f3] text-[#0070f3] outline-none text-[10px] font-black w-48 uppercase"
                            value={tempName}
                            onChange={(e) => setTempName(e.target.value)}
                            onBlur={() => {
                                setIsEditing(false);
                                if (tempName.trim() && tempName !== name && onUpdateName) {
                                    onUpdateName(tempName.trim());
                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    setIsEditing(false);
                                    if (tempName.trim() && tempName !== name && onUpdateName) {
                                        onUpdateName(tempName.trim());
                                    }
                                }
                            }}
                        />
                    ) : (
                        <div className="flex items-center gap-3 min-w-0">
                            <span
                                onClick={() => setIsEditing(true)}
                                className="text-white text-[10px] font-black hover:text-primary-brand truncate max-w-[200px] cursor-pointer transition-all uppercase tracking-tight"
                                title={name || "Unnamed Project"}
                            >
                                {name || "Unnamed Project"}
                            </span>
                            {isBusy || pulseStatus === 'syncing' ? (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-primary-brand/10 border border-primary-brand/20 animate-in fade-in duration-300">
                                    <Activity className="size-2.5 text-primary-brand animate-spin" />
                                    <span className="text-primary-brand text-[8px] font-black uppercase tracking-widest whitespace-nowrap">Neural Syncing...</span>
                                </div>
                            ) : pulseStatus === 'nominal' ? (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 group/pulse transition-all hover:bg-emerald-500/20">
                                    <ShieldCheck className="size-2.5 text-emerald-500 transition-transform" />
                                    <span className="text-emerald-500 text-[8px] font-black uppercase tracking-widest whitespace-nowrap">Live System Analysis</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20">
                                    <AlertCircle className="size-2.5 text-red-500 animate-bounce" />
                                    <span className="text-red-500 text-[8px] font-black uppercase tracking-widest whitespace-nowrap">Uplink Offline</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="h-4 w-px bg-white/10 mx-1" />

                {/* Navigation Inline */}
                <nav className={`hidden lg:flex items-center gap-1 ${isBusy ? 'pointer-events-none opacity-50' : ''}`}>
                    {[
                        { id: 'sprint_board', label: 'Sprint Board' },
                        { id: 'archives', label: 'Archives' },
                        { id: 'settings', label: 'Settings' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => onChangeTab && onChangeTab(tab.id)}
                            className={`px-3 py-1 rounded text-[9px] font-black transition-all uppercase tracking-widest ${activeTab === tab.id
                                ? 'text-white bg-primary-brand/10 border border-primary-brand/20'
                                : 'text-slate-500 hover:text-white'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="flex items-center gap-3">

                <div className="h-4 w-px bg-white/10 mx-1" />

                {/* Global Actions */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={onCopy}
                        className="p-1 text-slate-400 hover:text-white transition-all active:scale-90"
                        title="Copy Roadmap (MD)"
                    >
                        <Copy className="size-3.5" />
                    </button>
                    {/* Export dropdown */}
                    <div className="relative group">
                      <button className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-xs p-1" title="Export Project">
                        <Download className="size-3.5" />
                      </button>
                      
                      <div className="absolute right-0 top-full mt-1 bg-zinc-900 
                                      border border-white/10 rounded-xl overflow-hidden
                                      opacity-0 group-hover:opacity-100 transition-opacity
                                      z-50 min-w-[200px] shadow-xl pointer-events-none group-hover:pointer-events-auto">
                        <button
                          onClick={() => onExportBusinessReport?.()}
                          className="w-full text-left px-4 py-3 text-xs text-white/60
                                     hover:bg-white/5 hover:text-white transition-colors
                                     flex items-center gap-2"
                        >
                          <span>📄</span> Sprint Report (.md)
                        </button>
                        <div className="h-px bg-white/5" />
                        <button
                          onClick={() => onExportAIContext?.()}
                          className="w-full text-left px-4 py-3 text-xs text-white/60
                                     hover:bg-white/5 hover:text-white transition-colors
                                     flex items-center gap-2"
                        >
                          <span>🤖</span> AI Context (CLAUDE.md)
                        </button>
                      </div>
                    </div>
                </div>

                <div className="h-4 w-px bg-white/10 mx-1" />

                <button
                    onClick={handleCreateSprint}
                    disabled={isCreating}
                    className="flex items-center gap-2 rounded bg-primary-brand/10 border border-primary-brand/30 px-3 py-1 text-primary-brand hover:bg-primary-brand hover:text-white transition-all text-[9px] font-black uppercase tracking-widest"
                >
                    {isCreating ? <RotateCw className="size-3 animate-spin" /> : <Plus className="size-3" />}
                    <span>New Sprint</span>
                </button>

                <div
                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-7 border border-white/10 ml-2"
                    style={{
                        backgroundImage:
                            'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCKQ8-5vq2gchB0KB_rNTqsShb6wJ32Sg7KE95Z-55M32bYPU5Mr08BAPLlSOT7nl4tyI3UD3yJmGO9YVOdbVkFEigUou_EcIvJnh-W2bT_rTlOQfgzaUAPdo2ViVLibNMj33Z8Xa2vn4LXy3hMW2NbCK_npsY-LNmPfcMU-iGTgWuHEW2QN144Cc8TBqPY_9bXxPQ52MgCAQsRn0dgodjegLTc5zKZUiVNTTkX0DAqzmP_XZVlmQUofvi9uujZXHn_OcvqJNZwgDY")',
                    }}
                />
            </div>
        </header>
    );
}
