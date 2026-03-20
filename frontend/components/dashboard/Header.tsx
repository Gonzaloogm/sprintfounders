"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Copy, Download, PanelRightOpen, PanelRight } from 'lucide-react';

interface HeaderProps {
    name?: string;
    activeTab?: string;
    isBusy?: boolean;
    isRightPanelOpen?: boolean;
    onToggleRightPanel?: () => void;
    onChangeTab?: (tab: string) => void;
    onUpdateName?: (newName: string) => void;
    onCopy?: () => void;
    onExport?: () => void;
}

export default function Header({
    name,
    activeTab = 'sprint_board',
    isBusy = false,
    isRightPanelOpen = false,
    onToggleRightPanel,
    onChangeTab,
    onUpdateName,
    onCopy,
    onExport
}: HeaderProps) {
    const router = useRouter();
    const [isCreating, setIsCreating] = useState(false);

    // Inline editing state
    const [isEditing, setIsEditing] = useState(false);
    const [tempName, setTempName] = useState(name || "Unnamed Project");

    const handleCreateSprint = async () => {
        setIsCreating(true);
        try {
            const res = await fetch("http://localhost:8000/api/v1/workspaces", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({}),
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
        <header className="flex items-center justify-between whitespace-nowrap border-b border-white/[0.05] bg-[#030303]/80 backdrop-blur-xl px-6 py-4 shrink-0 z-20">
            <div className="flex items-center gap-8">
                {/* Back to Dashboard + Logo + Project Name */}
                <div className="flex items-center gap-3 text-white">
                    <div className="size-8 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#0070f3] to-[#7928ca] shadow-[0_0_15px_rgba(0,112,243,0.3)]">
                        <span className="material-symbols-outlined text-white text-[20px]">
                            rocket_launch
                        </span>
                    </div>
                    <h2 className="text-white text-lg font-extrabold leading-tight tracking-tight flex items-center min-w-0 font-display">
                        SprintFounders{" "}
                        <span className="text-white/10 mx-3 shrink-0">|</span>{" "}
                        {isEditing ? (
                            <input
                                type="text"
                                autoFocus
                                className="bg-transparent border-b border-[#0070f3] text-[#0070f3] outline-none w-48 sm:w-64 md:w-96"
                                value={tempName}
                                onChange={(e) => setTempName(e.target.value)}
                                onBlur={() => {
                                    setIsEditing(false);
                                    if (tempName.trim() && tempName !== name && onUpdateName) {
                                        onUpdateName(tempName.trim());
                                    } else {
                                        setTempName(name || "Unnamed Project");
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        setIsEditing(false);
                                        if (tempName.trim() && tempName !== name && onUpdateName) {
                                            onUpdateName(tempName.trim());
                                        } else {
                                            setTempName(name || "Unnamed Project");
                                        }
                                    } else if (e.key === 'Escape') {
                                        setIsEditing(false);
                                        setTempName(name || "Unnamed Project");
                                    }
                                }}
                            />
                        ) : (
                            <span
                                onClick={() => {
                                    setTempName(name || "Unnamed Project");
                                    setIsEditing(true);
                                }}
                                className="text-white hover:text-[#0070f3] truncate max-w-[150px] sm:max-w-[250px] md:max-w-[350px] lg:max-w-[500px] cursor-pointer decoration-[#0070f3]/50 underline-offset-4 transition-all"
                                title="Click to edit project name"
                            >
                                {name || "Unnamed Project"}
                            </span>
                        )}
                    </h2>
                </div>

                {/* Navigation — Dashboard text button + workspace tabs */}
                <nav className={`hidden lg:flex items-center gap-1 bg-white/[0.02] p-1 rounded-xl border border-white/[0.05] backdrop-blur-md ${isBusy ? 'pointer-events-none opacity-50 cursor-not-allowed select-none transition-opacity' : ''}`}>
                    <Link
                        href="/dashboard"
                        className="px-3 py-1.5 rounded-lg text-sm font-black text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all mr-1 uppercase tracking-widest text-[10px]"
                    >
                        Dashboard
                    </Link>
                    <div className="w-px h-3 bg-white/10 mx-1" />
                    <button
                        onClick={() => onChangeTab && onChangeTab('sprint_board')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all uppercase tracking-widest ${activeTab === 'sprint_board'
                            ? 'text-white bg-[#0070f3]/10 shadow-[0_0_15px_rgba(0,112,243,0.2)] border border-[#0070f3]/30'
                            : 'text-slate-500 hover:text-white hover:bg-white/[0.05] border border-transparent'
                            }`}
                    >
                        Sprint Board
                    </button>
                    <button
                        onClick={() => onChangeTab && onChangeTab('archives')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all uppercase tracking-widest ${activeTab === 'archives'
                            ? 'text-white bg-[#0070f3]/10 shadow-[0_0_15px_rgba(0,112,243,0.2)] border border-[#0070f3]/30'
                            : 'text-slate-500 hover:text-white hover:bg-white/[0.05] border border-transparent'
                            }`}
                    >
                        Archives
                    </button>
                    <button
                        onClick={() => onChangeTab && onChangeTab('settings')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all uppercase tracking-widest ${activeTab === 'settings'
                            ? 'text-white bg-[#0070f3]/10 shadow-[0_0_15px_rgba(0,112,243,0.2)] border border-[#0070f3]/30'
                            : 'text-slate-500 hover:text-white hover:bg-white/[0.05] border border-transparent'
                            }`}
                    >
                        Settings
                    </button>
                </nav>
            </div>

            {/* Right Section */}
            <div className="flex flex-1 justify-end gap-3 items-center">
                {/* Global Actions */}
                <div className="flex items-center gap-1 mr-2 bg-white/[0.02] p-1 rounded-xl border border-white/[0.05] backdrop-blur-md">
                    <button
                        onClick={onCopy}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.05] rounded-md transition-all active:scale-95"
                        title="Copy Roadmap (MD)"
                    >
                        <Copy className="size-4" />
                    </button>
                    <button
                        onClick={onExport}
                        className="flex items-center gap-2 px-2 py-1.5 text-slate-400 hover:text-white hover:bg-white/[0.05] rounded-md transition-all active:scale-95"
                        title="Download Project (MD)"
                    >
                        <Download className="size-4" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Download</span>
                    </button>
                    <div className="w-px h-3 bg-white/10 mx-1" />
                    <button
                        onClick={onToggleRightPanel}
                        className={`p-1.5 transition-all rounded-md active:scale-95 ${isRightPanelOpen ? 'text-[#0070f3] bg-[#0070f3]/10' : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'}`}
                        title={isRightPanelOpen ? "Close Side Panel" : "Open Side Panel"}
                    >
                        {isRightPanelOpen ? <PanelRightOpen className="size-4" /> : <PanelRight className="size-4" />}
                    </button>
                </div>

                {/* New Sprint Button */}
                <button
                    onClick={handleCreateSprint}
                    disabled={isCreating}
                    className="hidden sm:flex items-center justify-center gap-2 rounded-xl h-10 px-5 bg-[#0070f3]/10 border border-[#0070f3]/30 hover:bg-[#0070f3] hover:text-white text-[#0070f3] text-[10px] font-black shadow-lg transition-all disabled:opacity-50 uppercase tracking-[0.2em]"
                >
                    {isCreating ? (
                        <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                    ) : (
                        <span className="material-symbols-outlined text-[18px]">add</span>
                    )}
                    <span className="truncate">{isCreating ? "Creating..." : "New Sprint"}</span>
                </button>

                {/* User Avatar */}
                <div
                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-9 border border-white/10"
                    style={{
                        backgroundImage:
                            'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCKQ8-5vq2gchB0KB_rNTqsShb6wJ32Sg7KE95Z-55M32bYPU5Mr08BAPLlSOT7nl4tyI3UD3yJmGO9YVOdbVkFEigUou_EcIvJnh-W2bT_rTlOQfgzaUAPdo2ViVLibNMj33Z8Xa2vn4LXy3hMW2NbCK_npsY-LNmPfcMU-iGTgWuHEW2QN144Cc8TBqPY_9bXxPQ52MgCAQsRn0dgodjegLTc5zKZUiVNTTkX0DAqzmP_XZVlmQUofvi9uujZXHn_OcvqJNZwgDY")',
                    }}
                />
            </div>
        </header>
    );
}
