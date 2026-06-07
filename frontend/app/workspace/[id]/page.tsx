"use client";

import React, { useEffect, useState, useRef } from "react";
import Header from "@/components/dashboard/Header";
import SprintBoard from "@/components/dashboard/SprintBoard";
import E2BTerminal from "@/components/dashboard/E2BTerminal";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { Settings as SettingsIcon, Terminal } from "lucide-react";
import SidebarNav from "@/components/dashboard/SidebarNav";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import SummaryView from "@/components/dashboard/SummaryView";
import { ArchivesView, Snapshot } from "@/components/dashboard/ArchivesView";
import { useTelemetry } from "@/lib/hooks/useTelemetry";
import { useAuth } from "@/lib/hooks/useAuth";
import { Workspace } from "@/types/workspace";


const SettingsView = () => (
    <div className="flex-1 flex flex-col items-center justify-center bg-background-dark animate-in fade-in duration-500">
        <div className="w-full max-w-lg bg-surface-dark border border-border-dark rounded-xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-border-dark pb-4">
                <SettingsIcon className="text-primary size-6" />
                <h3 className="text-white text-lg font-bold">Workspace Settings</h3>
            </div>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="text-white font-medium">Strict Compliance Mode</h4>
                        <p className="text-xs text-slate-400">Forces agents to heavily index on regulatory limits.</p>
                    </div>
                    <div className="w-11 h-6 bg-primary rounded-full relative cursor-pointer opacity-50">
                        <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white"></div>
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="text-white font-medium">Maximum Creativity</h4>
                        <p className="text-xs text-slate-400">Allows lateral thinking during product ideation.</p>
                    </div>
                    <div className="w-11 h-6 bg-surface-dark border border-border-dark rounded-full relative cursor-pointer">
                        <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-slate-400"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

export default function WorkspacePage() {
    const { authHeaders } = useAuth();
    const { logEvent } = useTelemetry();
    const sprintBoardRef = useRef<{ handleCopy: () => void; handleExport: () => void } | null>(null);
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const id = params?.id as string;

    const [workspace, setWorkspace] = useState<Workspace | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("sprint_board");

    const [activeAgentName, setActiveAgentName] = useState(() => searchParams.get('agent') || "Home");
    const [isTransitioning, setIsTransitioning] = useState(false);

    // Sync state with URL parameter on mount only (one-way: URL → state)
    useEffect(() => {
        const agent = searchParams.get('agent') || "Home";
        if (agent !== activeAgentName) {
            setIsTransitioning(true);
            setTimeout(() => {
                setActiveAgentName(agent);
                setIsTransitioning(false);
            }, 150);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    // Function to change agent and update URL
    const handleSetAgent = (name: string) => {
        if (name === activeAgentName) return;
        setIsTransitioning(true);
        setTimeout(() => {
            setActiveAgentName(name);
            setIsTransitioning(false);
            if (name === "Home") {
                router.push(`/workspace/${id}`);
            } else {
                router.push(`/workspace/${id}?agent=${encodeURIComponent(name)}`);
            }
        }, 150);
    };

    // HITL orchestration states — decoupled for viability gate
    const [isResearching, setIsResearching] = useState(false);
    const [isArchitecting, setIsArchitecting] = useState(false);
    const [isCFOing, setIsCFOing] = useState(false);
    const [isUIUXing, setIsUIUXing] = useState(false);
    const [isVCing, setIsVCing] = useState(false);
    const [isBuilding, setIsBuilding] = useState(false);
    const [isWorkspaceBusy, setIsWorkspaceBusy] = useState(false);
    const [pivotMessage, setPivotMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;
        
        let eventSource: EventSource | null = null;
        let reconnectTimeout: NodeJS.Timeout | null = null;
        let reconnectAttempts = 0;
        const MAX_RECONNECT_ATTEMPTS = 10;
        const BASE_RECONNECT_DELAY = 2000; // 2 seconds
        let isUnmounted = false;

        const connect = () => {
            if (isUnmounted) return;
            
            const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            eventSource = new EventSource(
                `${API_BASE}/api/v1/workspaces/${id}/stream`
            );

            eventSource.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'heartbeat') {
                        // Heartbeat received — connection alive, reset counter
                        reconnectAttempts = 0;
                        return;
                    }
                    // Update workspace data only — no navigation
                    setWorkspace(data);
                    setLoading(false);
                    reconnectAttempts = 0; // Reset on successful message
                    // Update browser tab title with project name
                    if (data.name && data.name !== 'Unnamed Project' && data.name !== 'New Project') {
                        document.title = `${data.name} — SprintFounders`;
                    }
                } catch (e) {
                    console.error('SSE parse error:', e);
                }
            };

            eventSource.onerror = () => {
                if (isUnmounted) return;
                
                // Close the broken connection
                eventSource?.close();
                eventSource = null;

                if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
                    console.error('SSE: Max reconnect attempts reached');
                    return;
                }

                // Exponential backoff: 2s, 4s, 8s... max 30s
                const delay = Math.min(
                    BASE_RECONNECT_DELAY * Math.pow(2, reconnectAttempts),
                    30000
                );
                reconnectAttempts++;
                
                console.log(`SSE reconnecting in ${delay}ms (attempt ${reconnectAttempts})`);
                reconnectTimeout = setTimeout(connect, delay);
            };

            eventSource.onopen = () => {
                reconnectAttempts = 0; // Reset on successful open
            };
        };

        connect();

        return () => {
            isUnmounted = true;
            if (reconnectTimeout) clearTimeout(reconnectTimeout);
            if (eventSource) {
                eventSource.close();
                eventSource = null;
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const marketResearchStatus = 
        workspace?.market_research?.icp && 
        (workspace?.market_research?.viability_scoring?.pain_score ?? 0) > 0 ? "completed" : "pending";
    const cfoStatus = workspace?.financial_model ? "completed" : "pending";
    const vcSimulatorStatus = workspace?.vc_analysis ? "completed" : "pending";
    const isIdeaLocked = !!workspace?.is_idea_locked ||
        !!(workspace?.current_phase &&
            !(workspace.current_phase as string).includes("Phase 1") &&
            !(workspace.current_phase as string).includes("Phase 2") &&
            !(workspace.current_phase as string).includes("Phase 3") &&
            workspace.current_phase !== "Market Research" &&
            workspace.current_phase !== "CFO" &&
            workspace.current_phase !== "VC Simulator");

    const activeAbortControllerRef = React.useRef<AbortController | null>(null);
    const [isExecuting, setIsExecuting] = useState(false);
    const [preExecutionSnapshot, setPreExecutionSnapshot] = useState<Workspace | null>(null);
    // Guard flag: prevents the polling loop from re-setting isResearching after a user abort
    const wasAbortedRef = React.useRef<boolean>(false);

    const isSystemBusy = isResearching || isArchitecting || isCFOing || isUIUXing || isVCing || isBuilding || isWorkspaceBusy;

    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const showToast = (message: string) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(null), 4000);
    };

    // Universal stop: aborts whichever backend agent is currently running
    const handleAbortCurrentAgent = () => {
        wasAbortedRef.current = true;
        if (activeAbortControllerRef.current) {
            activeAbortControllerRef.current.abort();
            activeAbortControllerRef.current = null;
        }
        setIsExecuting(false);
        setIsResearching(false);
            setIsExecuting(false);
        setIsArchitecting(false);
            setIsExecuting(false);
        setIsCFOing(false);
        setIsUIUXing(false);
        setIsVCing(false);
        setIsBuilding(false);
        setIsWorkspaceBusy(false);
            setIsExecuting(false);
        if (preExecutionSnapshot) {
            setWorkspace(preExecutionSnapshot);
            setPreExecutionSnapshot(null);
        }
        showToast("Execution aborted. State rolled back.");
    };

    /* handleCancelResearch is unused */

    const handleRunUIUX = async () => {
        setIsWorkspaceBusy(true);
        setIsUIUXing(true);
        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();

        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/uiux`, {
                method: "POST",
                signal: activeAbortControllerRef.current.signal,
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                if (errorData.detail?.error === "Phase Gating Violation") {
                    showToast(errorData.detail.message);
                } else {
                    showToast(errorData.detail?.message || errorData.detail || "UI/UX Agent failed");
                }
                throw new Error(errorData.detail?.message || errorData.detail || `Backend error: ${res.status}`);
            }

            const data = await res.json();
            setWorkspace(data);
        } catch (error) {
            const message = error instanceof Error ? error.message : "UI/UX Agent failed";
            if (!(error instanceof Error && error.name === 'AbortError')) {
                console.error("UI/UX Agent failed:", error);
                alert("ARIA Schema Mismatch - Check backend logs for Pydantic validation errors.");
            }
        } finally {
            setIsUIUXing(false);
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    const handleLockState = async () => {
        // 1. Immediate local state: user sees transition instantly
        setWorkspace((prev: Workspace | null) => {
            if (!prev) { console.error("[STATE] handleLockState: No workspace found."); return prev; }
            return { ...prev, is_idea_locked: true, current_phase: "Phase 4: Architecture" };
        });

        // 2. Persist to backend in ONE ATOMIC PATCH
        try {
            const resPatch = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify({
                    is_idea_locked: true,
                    is_research_validated: true,
                    active_agent: "Architect",
                    current_phase: "Phase 4: Architecture"
                }),
            });

            if (!resPatch.ok) {
                const errorData = await resPatch.json().catch(() => ({}));
                throw new Error(errorData.detail || `PATCH failed: ${resPatch.status}`);
            }

            // 3. Re-fetch fresh workspace to guarantee DB and local state are synced
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`);
            if (res.ok) {
                const freshWorkspace = await res.json();
                setWorkspace(freshWorkspace);
                logEvent({
                    workspace_id: id,
                    type: "Idea Locked",
                    message: "Strategic specifications frozen. Entering Phase 4: Architecture."
                });
            }
        } catch (err) {
            console.error("[STATE] Failed to persist lock to backend:", err);
        }
    };

    const handleFinalizeArchitecture = () => {
        setActiveAgentName("UI/UX");
    };

    const handleStrategicPivot = async () => {
        if (workspace?.is_idea_locked) { console.error("[STATE] handleStrategicPivot BLOCKED — idea is locked."); return; }
        setIsWorkspaceBusy(true);
        try {
            // 1. Immediate local state: user sees reset instantly
            setWorkspace((prev: Workspace | null) => {
                if (!prev) { console.error("[STATE] handleStrategicPivot: No workspace found."); return prev; }
                return {
                    ...prev,
                    is_idea_locked: false,
                    current_phase: "Phase 1: Market Research",
                    market_research: undefined,
                    product_architecture: undefined,
                    financial_model: undefined,
                    vc_analysis: undefined
                };
            });
            setActiveAgentName("Market Research");

            // 2. Persist reset to backend via reset-sprint endpoint
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/reset-sprint`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", ...authHeaders }
            });

            if (res.ok) {
                const updated = await res.json();
                setWorkspace(updated);
                logEvent({
                    workspace_id: id,
                    type: "Strategic Pivot Accepted",
                    message: `Protocol reset. Pivoted to new strategic direction.`
                });
            }
        } catch (err) {
            console.error("[STATE] Failed to persist pivot to backend:", err);
        } finally {
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    const handleGlobalPivot = async () => {
        setIsWorkspaceBusy(true);
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/reset-sprint`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", ...authHeaders }
            });
            if (res.ok) {
                const updated = await res.json();
                setWorkspace(updated);
                setActiveAgentName("Market Research");
                logEvent({
                    workspace_id: id,
                    type: "Global Sprint Reset",
                    message: "Full system rollback to initial Market Research state."
                });
            }
        } catch (error) {
            console.error("Global Pivot failed:", error);
        } finally {
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    const handleRestoreVersion = async (snapshot: Snapshot) => {
        setIsWorkspaceBusy(true);
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/restore`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify({
                    raw_idea: snapshot.raw_idea || snapshot.idea || null,
                    market_research: snapshot.market_research || null,
                    total_viability_score: snapshot.total_viability_score ?? null,
                    product_architecture: snapshot.product_architecture || snapshot.previous_architecture || null,
                    ui_ux_design: snapshot.ui_ux_design || snapshot.previous_ui_ux_design || null,
                    financial_model: snapshot.financial_model || null,
                    vc_analysis: snapshot.vc_analysis || null,
                    // Never restore builder_data — too large, user must rebuild
                })
            });

            if (!res.ok) {
                const errText = await res.text();
                console.error("Restore failed:", errText);
                showToast(`Restore failed: ${res.status}`);
                return;
            }

            const updatedWorkspace = await res.json();
            setWorkspace(updatedWorkspace);

            const ideaStr = snapshot.raw_idea || snapshot.idea || "Unknown Version";
            logEvent({
                workspace_id: id,
                type: "Rollback Protocol Active",
                message: `System state restored to: ${typeof ideaStr === 'string' ? ideaStr.slice(0, 50) : 'version snapshot'}...`
            });

            setActiveTab("sprint_board");
            // Navigate to the furthest completed phase
            if (updatedWorkspace.ui_ux_design) setActiveAgentName("UI/UX");
            else if (updatedWorkspace.product_architecture) setActiveAgentName("Architect");
            else if (updatedWorkspace.vc_analysis) setActiveAgentName("VC Simulator");
            else if (updatedWorkspace.financial_model) setActiveAgentName("CFO");
            else setActiveAgentName("Market Research");

            showToast("Version restored successfully");
        } catch (error) {
            console.error("Error restoring version:", error);
            showToast("Failed to restore version — see console for details");
        } finally {
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    // HITL Phase 1: Run Market Research only
    const handleRunResearch = async (idea: string): Promise<void> => {
        // Reset abort guard so polling can engage normally on a fresh run
        wasAbortedRef.current = false;
        setIsResearching(true);
        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/research`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify({ raw_idea: idea }),
                signal: activeAbortControllerRef.current.signal
            });
            if (res.ok) {
                const reader = res.body?.getReader();
                const decoder = new TextDecoder("utf-8");
                if (reader) {
                    let done = false;
                    let buffer = "";
                    while (!done) {
                        const { value, done: doneReading } = await reader.read();
                        done = doneReading;
                        if (value) {
                            buffer += decoder.decode(value, { stream: true });
                            const lines = buffer.split('\n');
                            buffer = lines.pop() || "";
                            for (const line of lines) {
                                if (line.startsWith('data: ')) {
                                    try {
                                        const parsed = JSON.parse(line.substring(6));
                                        if (parsed.status === 'complete' && parsed.data) {
                                            setWorkspace(parsed.data);
                                        }
                                    } catch (e) {
                                        // ignore parse errors
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                const errorData = await res.json().catch(() => ({}));
                const errorMessage = errorData.detail || `Market research failed: ${res.status}`;

                // If it's our 400 Guardrail validation error, warn silently and throw to UI
                if (res.status === 400) {
                    console.warn("Guardrail Validation Blocked:", errorMessage);
                    const err = new Error(errorMessage);
                    (err as Error & { isValidation?: boolean }).isValidation = true;
                    throw err;
                }

                console.error(errorMessage);
                throw new Error("An unexpected error occurred during research.");
            }
        } catch (error) {
            const err = error as Error & { isValidation?: boolean; response?: unknown };
            if (err.name === 'AbortError') {
                return;
            }
            if (!err.isValidation) {
                console.error("Error running market research:", err.message || err);
                if (err.response) {
                    console.error("Backend Error Data:", err.response);
                }
            }
            throw err;
        } finally {
            setIsResearching(false);
            setIsExecuting(false);
        }
    };

    // HITL Phase 2: User approved viability → run Product Architect
    const handleRunArchitect = async () => {
        wasAbortedRef.current = false;
        setIsArchitecting(true);
        sessionStorage.setItem(`isArchitecting_${id}`, "true"); // Persist hydration flag

        // Graceful fallback for phase update — non-blocking
        try {
            await fetch(`http://localhost:8000/api/v1/workspaces/${id}/phase`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify({ current_phase: "Product Architect" })
            });
        } catch (e) {
            // Non-blocking — proceed anyway
            console.warn("Phase update skipped (non-blocking):", e);
        }

        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/architect`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                signal: activeAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
                logEvent({
                    workspace_id: id,
                    type: "Blueprint Finalized",
                    message: "Technical architecture and roadmap generated successfully."
                });
            } else {
                const errData = await res.json().catch(() => ({}));
                if (errData.detail?.error === "Phase Gating Violation") {
                    showToast(errData.detail.message);
                } else {
                    showToast(errData.detail?.message || errData.detail || "Product architect failed");
                }
                console.error("Product architect failed:", errData);
            }
        } catch (error) {
            if (!(error instanceof Error && error.name === 'AbortError')) {
                console.error("Error running product architect:", error);
            }
        } finally {
            setIsArchitecting(false);
            setIsExecuting(false);
            sessionStorage.removeItem(`isArchitecting_${id}`);
        }
    };

    // HITL Phase 3: Run Virtual CFO
    const handleRunCFO = async () => {
        wasAbortedRef.current = false;
        setIsCFOing(true);
        setIsWorkspaceBusy(true);
        setActiveAgentName("CFO");

        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/cfo`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                signal: activeAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
                logEvent({
                    workspace_id: id,
                    type: "CFO Simulation Finalized",
                    message: "Financial model and unit economics audit complete."
                });
            } else {
                const rawText = await res.text();
                console.error("CRITICAL BACKEND ERROR:", rawText);

                let errData: any = {};
                try {
                    errData = JSON.parse(rawText);
                } catch (e) {
                    console.error("Failed to parse backend error as JSON. Raw text received.");
                }

                if (errData.detail?.error === "Phase Gating Violation") {
                    showToast(errData.detail.message);
                } else {
                    showToast(errData.detail?.message || errData.detail || "Internal CFO Error. Check console.");
                }
            }
        } catch (error) {
            if (!(error instanceof Error && error.name === 'AbortError')) {
                console.error("Error running Virtual CFO:", error);
            }
        } finally {
            setIsCFOing(false);
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    // HITL Phase 4: Run VC Simulator
    const handleRunVC = async () => {
        wasAbortedRef.current = false;
        setIsVCing(true);
        setIsWorkspaceBusy(true);
        setActiveAgentName("VC Simulator");

        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/vc`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                signal: activeAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
            } else {
                const errData = await res.json().catch(() => ({}));
                if (errData.detail?.error === "Phase Gating Violation") {
                    showToast(errData.detail.message);
                } else {
                    showToast(errData.detail?.message || errData.detail || "VC Simulator failed");
                }
                const errorMessage = errData.detail?.message || errData.detail || "VC Simulator failed";
                console.error("VC Error Detail:", errorMessage);
                throw new Error(errorMessage);
            }
        } catch (error) {
            const err = error as Error;
            if (err.name !== 'AbortError') {
                console.error("Error running VC Simulator:", err.message || err);
            }
        } finally {
            setIsVCing(false);
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    // HITL Phase 4b: VC-Driven Pivot
    const PIVOT_MESSAGES = [
        "Ingesting VC feedback into strategic context...",
        "Reconstructing market hypothesis...",
        "Re-analyzing competitive landscape...",
        "Synthesizing pivot thesis...",
        "Finalizing strategic direction...",
    ];

    const handleRunVCPivot = async () => {
        setIsWorkspaceBusy(true);
        setIsResearching(true); // Show research loading state
        setActiveAgentName("Market Research"); // Route immediately to Research View

        // Start rotating messages
        setPivotMessage(PIVOT_MESSAGES[0]);
        let msgIndex = 0;
        const msgInterval = setInterval(() => {
            msgIndex = (msgIndex + 1) % PIVOT_MESSAGES.length;
            setPivotMessage(PIVOT_MESSAGES[msgIndex]);
        }, 4000);

        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/vc-pivot`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                signal: AbortSignal.timeout(300000) // 5 minute timeout
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
                logEvent({
                    workspace_id: id,
                    type: "Strategic Pivot Accepted",
                    message: "VC-driven strategic pivot accepted. Returning to Research phase."
                });
                setActiveTab("sprint_board");
            } else {
                const errData = await res.json().catch(() => ({}));
                console.error("VC Pivot failed:", errData.detail || "Unknown error");
            }
        } catch (error) {
            const err = error as Error;
            if (err.name !== 'AbortError') {
                console.error("Error running VC Pivot:", err.message || err);
            }
        } finally {
            clearInterval(msgInterval as any);
            setPivotMessage(null);
            setIsVCing(false);
            setIsResearching(false);
            setIsExecuting(false);
            setIsWorkspaceBusy(false);
        }
    };
    // HITL Phase 5: MVP Builder
    const handleRunBuild = async (phase: number = 1) => {
        setIsBuilding(true);
        setIsWorkspaceBusy(true);
        setActiveAgentName("Builder");

        setWorkspace((prev: Workspace | null) => prev ? {
            ...prev,
            builder_data: {
                ...(prev.builder_data || {}),
                status: 'building',
                execution_logs: `Provisioning E2B Cloud Sandbox and installing system dependencies for Phase ${phase}...`
            }
        } : null);

        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/build?phase=${phase}`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                signal: activeAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
                logEvent({
                    workspace_id: id,
                    type: "Sandbox Deployment Started",
                    message: "E2B Cloud Sandbox initialized. Initial build sequence started."
                });
            } else {
                console.error("MVP Build failed");
            }
        } catch (error) {
            if (!(error instanceof Error && error.name === 'AbortError')) {
                console.error("Error running MVP Build:", error);
            }
        } finally {
            setIsBuilding(false);
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    const handleFixBuild = async () => {
        setIsBuilding(true);
        setIsWorkspaceBusy(true);
        setActiveAgentName("Builder");

        setWorkspace((prev: Workspace | null) => prev ? {
            ...prev,
            builder_data: {
                ...(prev.builder_data || {}),
                status: 'building',
                execution_logs: 'Debugger Agent analyzing crash logs and applying surgical fixes...'
            }
        } : null);

        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/fix`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                signal: activeAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
            } else {
                const errData = await res.json().catch(() => ({}));
                console.error("Debugger Fix failed:", errData.detail || "Unknown error");
            }
        } catch (error) {
            const err = error as Error;
            if (err.name !== 'AbortError') {
                console.error("Error running Debugger Fix:", err.message || err);
            }
        } finally {
            setIsBuilding(false);
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    const handleReAnalyze = async (agent: string) => {
        setIsWorkspaceBusy(true);
        try {
            const fieldMap: Record<string, string> = {
                "Market Research": "market_research",
                "CFO": "financial_model",
                "VC Simulator": "vc_analysis",
                "Architect": "product_architecture",
                "UI/UX": "ui_ux_design",
            };
            const field = fieldMap[agent];

            // 1. Clear locally
            setWorkspace((prev: Workspace | null) => prev ? { ...prev, [field]: undefined } : null);

            // 2. Clear on backend
            await fetch(`http://localhost:8000/api/v1/workspaces/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify({ [field]: null }),
            });

            // 3. Optional: Trigger specific agent (Disabled per requirements - reset to READY state instead)
            /* 
            if (agent === "Market Research") handleRunResearch(workspace?.raw_idea as string);
            else if (agent === "CFO") handleRunCFO();
            else if (agent === "VC Simulator") handleRunVC();
            else if (agent === "Architect") handleRunArchitect();
            else if (agent === "UI/UX") handleRunUIUX();
            */

        } catch (error) {
            console.error("Re-analyze failed:", error);
        } finally {
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    const handleProceed = async (currentPhase: string, nextAgent: string) => {
        setIsWorkspaceBusy(true);
        try {
            // Build validation payload: force-validate current phase + all predecessors
            const validationMap: Record<string, string> = {
                "Market Research": "is_research_validated",
                "CFO": "is_cfo_validated",
                "VC Simulator": "is_vc_validated",
                "Architect": "is_architect_validated",
                "UI/UX": "is_uiux_validated",
            };
            const field = validationMap[currentPhase];

            const patchBody: Record<string, any> = {
                ...(field ? { [field]: true } : {}),
                active_agent: nextAgent,
                current_phase: nextAgent,
                // Ensure all predecessor phases stay validated
                ...(nextAgent === 'CFO' && { is_research_validated: true }),
                ...(nextAgent === 'VC Simulator' && {
                    is_research_validated: true,
                    is_cfo_validated: true
                }),
                ...(nextAgent === 'Architect' && {
                    is_research_validated: true,
                    is_cfo_validated: true,
                    is_vc_validated: true
                }),
                ...((nextAgent === 'UI/UX' || nextAgent === 'UIUX') && {
                    is_research_validated: true,
                    is_cfo_validated: true,
                    is_vc_validated: true,
                    is_architect_validated: true
                }),
                ...(nextAgent === 'Builder' && {
                    is_research_validated: true,
                    is_cfo_validated: true,
                    is_vc_validated: true,
                    is_architect_validated: true,
                    is_uiux_validated: true
                }),
            };

            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify(patchBody),
            });

            if (res.ok) {
                const updated = await res.json();
                setWorkspace(updated);
                setActiveAgentName(nextAgent);

                // Auto-run next agent if it hasn't run yet
                if ((nextAgent === "CFO" || nextAgent === "Virtual CFO") && !updated.financial_model) {
                    setTimeout(() => handleRunCFO(), 500);
                } else if ((nextAgent === "VC Simulator" || nextAgent === "VC") && !updated.vc_analysis) {
                    setTimeout(() => handleRunVC(), 500);
                } else if ((nextAgent === "Architect" || nextAgent === "Product Architect") && !updated.product_architecture) {
                    setTimeout(() => handleRunArchitect(), 500);
                } else if ((nextAgent === "UI/UX" || nextAgent === "UIUX") && !updated.ui_ux_design) {
                    // Small delay to let UI render first
                    setTimeout(() => handleRunUIUX(), 500);
                }

                router.push(`/workspace/${id}?agent=${encodeURIComponent(nextAgent)}`);
            } else {
                const errData = await res.json().catch(() => ({}));
                console.error("Phase validation failed:", errData);
                showToast(errData.detail?.message || errData.detail || "Validation failed");
            }
        } catch (error) {
            console.error("Proceed navigation failed:", error);
        } finally {
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    const handleRunIteration = async (prompt: string) => {
        setWorkspace((prev: Workspace | null) => prev ? {
            ...prev,
            builder_data: {
                ...(prev.builder_data || {}),
                status: 'building',
                execution_logs: 'Modifying MVP source code and rebooting sandbox...'
            }
        } : null);

        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/build/iterate`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                body: JSON.stringify({ user_prompt: prompt }),
                signal: activeAbortControllerRef.current.signal
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                setWorkspace(data);
            } else {
                console.error("Iteration failed:", data.detail);
            }
        } catch (error: any) {
            if (error.name !== 'AbortError') {
                console.error("Error running iteration:", error);
            }
        } finally {
            setIsBuilding(false);
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };

    const handleRunNextPhase = async () => {
        setWorkspace((prev: Workspace | null) => prev ? {
            ...prev,
            builder_data: {
                ...(prev.builder_data || {}),
                status: 'building',
                execution_logs: 'Implementing next roadmap phase and updating codebase...'
            }
        } : null);

        setIsBuilding(true);
        setIsWorkspaceBusy(true);

        setPreExecutionSnapshot(workspace ? structuredClone(workspace) : null);
        setIsExecuting(true);
        if (activeAbortControllerRef.current) activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/build/next-phase`, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders },
                signal: activeAbortControllerRef.current.signal
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                setWorkspace(data);
            } else {
                console.error("Phased Build failed:", data.detail);
            }
        } catch (error: any) {
            if (error.name !== 'AbortError') {
                console.error("Error executing next phase:", error);
            }
        } finally {
            setIsBuilding(false);
            setIsWorkspaceBusy(false);
            setIsExecuting(false);
        }
    };


    const buildAIContext = (workspace: any, name: string): string => {
        const lines: string[] = [];
        const projectName = name || workspace.raw_idea || 'Project';

        lines.push(`# CLAUDE.md — AI Development Context`);
        lines.push(`# Project: ${projectName}`);
        lines.push(`# Generated by SprintFounders\n`);

        lines.push('## PROJECT OVERVIEW\n');
        lines.push(`You are building: **${projectName}**`);
        if (workspace.market_research?.icp?.summary) {
            lines.push(`\nTarget user: ${workspace.market_research.icp.summary}`);
        }
        if (workspace.market_research?.strategic_differentiators?.[0]) {
            lines.push(`\nCore differentiator: ${workspace.market_research.strategic_differentiators[0]}`);
        }
        lines.push('');

        // TECH STACK
        const arch = workspace.product_architecture;
        if (arch?.technical_stack?.length) {
            lines.push('## TECH STACK\n');
            lines.push('Use EXACTLY these technologies:\n');
            arch.technical_stack.forEach((t: any) => {
                lines.push(`- **${t.role}:** ${t.technology} ${t.version ?? ''}`);
                if (t.rejected_alternative) {
                    lines.push(`  - Do NOT use: ${t.rejected_alternative}`);
                }
            });
            lines.push('');
        }

        // DATABASE SCHEMA
        if (arch?.database_schema) {
            lines.push('## DATABASE SCHEMA\n');
            lines.push('```sql');
            const schema = arch.database_schema;
            if (typeof schema === 'string') {
                lines.push(schema);
            } else if (schema.tables?.length) {
                schema.tables.forEach((table: any) => {
                    lines.push(`-- Table: ${table.table_name}`);
                    lines.push(`CREATE TABLE ${table.table_name} (`);
                    if (table.columns?.length) {
                        table.columns.forEach((col: any, i: number) => {
                            const comma = i < table.columns.length - 1 ? ',' : '';
                            const pk = col.is_primary_key ? ' PRIMARY KEY' : '';
                            const fk = col.is_foreign_key ? ` REFERENCES ${col.references ?? ''}` : '';
                            lines.push(`  ${col.column_name} ${col.data_type}${pk}${fk}${comma}`);
                        });
                    }
                    lines.push(');\n');
                    if (table.description) lines.push(`-- ${table.description}\n`);
                });
            } else {
                lines.push(JSON.stringify(schema, null, 2));
            }
            lines.push('```\n');
        }

        // API ENDPOINTS
        if (arch?.api_endpoints?.length) {
            lines.push('## API ENDPOINTS\n');
            lines.push('Implement these endpoints:\n');
            arch.api_endpoints.forEach((ep: any) => {
                const method = ep.method ?? ep.http_method ?? 'GET';
                const path = ep.endpoint ?? ep.path ?? ep.route ?? '';
                const desc = ep.description ?? ep.purpose ?? '';
                lines.push(`### ${method} ${path}`);
                lines.push(`${desc}`);
                if (ep.request_body) lines.push(`Request: \`${JSON.stringify(ep.request_body)}\``);
                if (ep.response_schema) lines.push(`Response: \`${JSON.stringify(ep.response_schema)}\``);
                lines.push('');
            });
        }

        // MVP SCOPE
        if (arch?.mvp_scope) {
            lines.push('## MVP SCOPE\n');
            lines.push('Build ONLY these features for the MVP:\n');
            if (arch.mvp_scope.full_details) {
                lines.push(arch.mvp_scope.full_details);
            } else if (arch.mvp_scope.summary) {
                lines.push(arch.mvp_scope.summary);
            }
            lines.push('');
        }

        // DEVELOPMENT PHASES
        if (arch?.development_roadmap?.length) {
            lines.push('## IMPLEMENTATION ORDER\n');
            lines.push('Build in this exact order:\n');
            arch.development_roadmap.forEach((phase: any, i: number) => {
                lines.push(`### Phase ${i+1}: ${phase.phase_name ?? phase.name ?? ''}`);
                if (phase.key_tasks?.length) {
                    phase.key_tasks.forEach((t: string) => lines.push(`- [ ] ${t}`));
                }
                lines.push('');
            });
        }

        // DESIGN SYSTEM
        if (workspace.ui_ux_design) {
            const uiux = workspace.ui_ux_design;
            lines.push('## DESIGN SYSTEM\n');

            if (uiux.design_system?.color_palette) {
                lines.push('### Colors');
                lines.push('```css');
                Object.entries(uiux.design_system.color_palette).forEach(([k, v]) => {
                    lines.push(`--color-${k.toLowerCase().replace(/_/g,'-')}: ${v};`);
                });
                lines.push('```\n');
            }

            if (uiux.design_system?.typography) {
                lines.push('### Typography');
                lines.push('```css');
                Object.entries(uiux.design_system.typography).forEach(([k, v]) => {
                    lines.push(`--font-${k}: ${v};`);
                });
                lines.push('```\n');
            }

            if (uiux.interface_blueprints?.length) {
                lines.push('### Key Screens to Build');
                uiux.interface_blueprints.forEach((screen: any) => {
                    lines.push(`#### ${screen.view_name ?? screen.name}`);
                    lines.push(`Route: \`${screen.route ?? '/'}\``);
                    if (screen.priority_widgets?.length) {
                        lines.push('Components needed:');
                        screen.priority_widgets.forEach((w: string) => lines.push(`- ${w}`));
                    }
                    if (screen.sql_schema_source?.length) {
                        lines.push('Data sources:');
                        screen.sql_schema_source.forEach((s: string) => lines.push(`- \`${s}\``));
                    }
                    lines.push('');
                });
            }

            if (uiux.user_journey_maps?.length) {
                lines.push('### User Flows');
                uiux.user_journey_maps.forEach((journey: any) => {
                    lines.push(`#### ${journey.persona ?? journey.user_type}`);
                    lines.push(`Goal: ${journey.goal ?? ''}`);
                    if (journey.steps?.length) {
                        journey.steps.forEach((step: any, i: number) => {
                            const desc = typeof step === 'string' ? step : step.action ?? step.description ?? JSON.stringify(step);
                            lines.push(`${i+1}. ${desc}`);
                        });
                    }
                    lines.push('');
                });
            }
        }

        // ENVIRONMENT VARIABLES
        lines.push('## ENVIRONMENT VARIABLES REQUIRED\n');
        lines.push('```env');
        lines.push('# Database');
        lines.push('DATABASE_URL=');
        lines.push('');
        lines.push('# Authentication');
        lines.push('JWT_SECRET=');
        lines.push('SUPABASE_URL=');
        lines.push('SUPABASE_ANON_KEY=');
        lines.push('');
        
        // Add stack-specific env vars
        if (arch?.technical_stack) {
            const hasStripe = arch.technical_stack.some((t: any) => 
                t.technology?.toLowerCase().includes('stripe'));
            const hasRedis = arch.technical_stack.some((t: any) => 
                t.technology?.toLowerCase().includes('redis'));
            if (hasStripe) lines.push('STRIPE_SECRET_KEY=\nSTRIPE_WEBHOOK_SECRET=\n');
            if (hasRedis) lines.push('REDIS_URL=\n');
        }
        lines.push('```\n');

        // BUSINESS CONTEXT
        lines.push('## BUSINESS CONTEXT (do not over-engineer)\n');
        
        if (workspace.financial_model?.unit_economics) {
            const ue = workspace.financial_model.unit_economics;
            lines.push(`- Target ARPU: $${ue.average_revenue_per_user_monthly?.toLocaleString()}/month`);
            lines.push(`- Target CAC: $${ue.customer_acquisition_cost_blended?.toLocaleString()}`);
            lines.push(`- LTV:CAC target: ${ue.ltv_to_cac_ratio}x`);
        }

        if (workspace.vc_analysis?.the_bear_case) {
            lines.push(`\n**Critical risk to address in architecture:**`);
            lines.push(`> ${workspace.vc_analysis.the_bear_case}`);
        }

        lines.push('\n## INSTRUCTIONS FOR AI ASSISTANT\n');
        lines.push('1. Build incrementally — start with database models, then API, then frontend');
        lines.push('2. Follow the tech stack exactly — no substitutions without explicit approval');
        lines.push('3. The MVP scope is fixed — do not add features not listed above');
        lines.push('4. Use the database schema as the single source of truth');
        lines.push('5. Each API endpoint must match the specification above exactly');
        lines.push('6. Apply the design system tokens consistently across all components');
        lines.push('7. The user flows define the navigation structure — follow them');

        return lines.join('\n');
    };


    const handleExportBusinessReport = () => {
        console.log('EXPORT TRIGGERED, workspace:', workspace);
        const ws = workspace as any;

        if (!ws) {
            console.error('No workspace data available');
            return;
        }

        const projectName = ws.name && ws.name !== 'Unnamed Project' 
            ? ws.name 
            : ws.raw_idea?.slice(0, 30) || 'Sprint';
        
        const date = new Date().toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        const lines: string[] = [];
        lines.push(`# ${projectName}`);
        lines.push(`*SprintFounders Sprint Report — ${date}*\n`);
        lines.push('---\n');

        // MARKET RESEARCH
        if (ws.market_research) {
            const mr = ws.market_research as any;
            lines.push('## Market Research\n');
            lines.push(`**Viability Score:** ${mr.viability_score ?? 'N/A'}/100`);
            lines.push(`**Level:** ${mr.viability_level ?? 'N/A'}\n`);

            if (mr.viability_scoring?.viability_notes) {
                lines.push(`> ${mr.viability_scoring.viability_notes}\n`);
            }

            if (mr.icp?.summary) {
                lines.push('### Ideal Customer Profile');
                lines.push(mr.icp.summary + '\n');
            }

            if (mr.market_size_estimation?.summary) {
                lines.push('### Market Size');
                lines.push(`**${mr.market_size_estimation.summary}**\n`);
            }

            if (mr.strategic_differentiators?.length) {
                lines.push('### Strategic Differentiators');
                mr.strategic_differentiators.forEach((d: string) => {
                    lines.push(`- ${d}`);
                });
                lines.push('');
            }

            if (mr.competitors?.length) {
                lines.push('### Competitive Landscape');
                lines.push('| Company | Category | Weakness |');
                lines.push('|---------|----------|----------|');
                mr.competitors.forEach((c: any) => {
                    const weakness = (c.weakness || '').replace(/\|/g, '-');
                    lines.push(`| **${c.name}** | ${c.category} | ${weakness} |`);
                });
                lines.push('');
            }

            if (mr.technical_barriers) {
                lines.push('### Technical Barriers');
                Object.entries(mr.technical_barriers).forEach(([k, v]) => {
                    lines.push(`**${k}:** ${v}\n`);
                });
            }

            if (mr.regulatory_landscape) {
                const rl = mr.regulatory_landscape;
                lines.push('### Regulatory Landscape');
                lines.push(`- **Primary Regulation:** ${rl.primary_regulation ?? 'N/A'}`);
                lines.push(`- **Compliance Timeline:** ${rl.timeline_to_compliance ?? 'N/A'}`);
                lines.push(`- **Est. Annual Cost:** ${rl.compliance_cost_estimate ?? 'N/A'}\n`);
            }
            lines.push('---\n');
        }

        // FINANCIAL MODEL
        if (ws.financial_model) {
            const fm = ws.financial_model;
            lines.push('## Financial Model\n');

            if (fm.unit_economics) {
                const ue = fm.unit_economics;
                lines.push('### Unit Economics');
                lines.push(`| Metric | Value |`);
                lines.push(`|--------|-------|`);
                if (ue.lifetime_value) lines.push(`| LTV | $${Number(ue.lifetime_value).toLocaleString()} |`);
                if (ue.ltv_to_cac_ratio) lines.push(`| LTV:CAC | ${ue.ltv_to_cac_ratio}x |`);
                if (ue.cac_payback_period_months) lines.push(`| CAC Payback | ${ue.cac_payback_period_months} months |`);
                if (ue.gross_margin_percentage) lines.push(`| Gross Margin | ${(Number(ue.gross_margin_percentage) * 100).toFixed(0)}% |`);
                if (ue.monthly_churn_rate_percentage) lines.push(`| Monthly Churn | ${(Number(ue.monthly_churn_rate_percentage) * 100).toFixed(1)}% |`);
                lines.push('');
            }

            if (fm.runway_scenarios?.base_case) {
                lines.push('### Runway');
                lines.push(`**Base Case:** ${fm.runway_scenarios.base_case.total_months_runway} months\n`);
            }

            if (fm.cfo_verdict) {
                lines.push('### CFO Verdict');
                lines.push(`> ${fm.cfo_verdict}\n`);
            }
            lines.push('---\n');
        }

        // VC ANALYSIS
        if (ws.vc_analysis) {
            const vc = ws.vc_analysis;
            lines.push('## VC Analysis\n');
            lines.push(`**VC Score: ${vc.vc_score}/100**\n`);

            if (vc.the_bull_case) {
                lines.push('### Bull Case');
                lines.push(`> ${vc.the_bull_case}\n`);
            }

            if (vc.the_bear_case) {
                lines.push('### Bear Case');
                lines.push(`> ${vc.the_bear_case}\n`);
            }

            if (vc.critical_questions?.length) {
                lines.push('### Critical Questions');
                vc.critical_questions.forEach((q: string, i: number) => {
                    lines.push(`${i + 1}. ${q}`);
                });
                lines.push('');
            }

            if (vc.due_diligence_risks?.length) {
                lines.push('### Due Diligence Risks');
                lines.push('| Category | Probability | Deal Breaker |');
                lines.push('|----------|-------------|--------------|');
                vc.due_diligence_risks.forEach((r: any) => {
                    lines.push(`| ${r.risk_category} | ${r.probability ?? 'N/A'} | ${r.deal_breaker_potential ?? 'N/A'} |`);
                });
                lines.push('');
            }
            lines.push('---\n');
        }

        // ARCHITECTURE
        if (ws.product_architecture) {
            const arch = ws.product_architecture;
            lines.push('## Technical Architecture\n');

            if (arch.mvp_scope?.summary) {
                lines.push('### MVP Scope');
                lines.push(`> ${arch.mvp_scope.summary}\n`);
            }

            if (arch.technical_stack?.length) {
                lines.push('### Tech Stack');
                lines.push('| Role | Technology | Version |');
                lines.push('|------|-----------|---------|');
                arch.technical_stack.forEach((t: any) => {
                    lines.push(`| ${t.role ?? ''} | ${t.technology ?? ''} | ${t.version ?? 'latest'} |`);
                });
                lines.push('');
            }

            if (arch.development_roadmap?.length) {
                lines.push('### Development Roadmap');
                arch.development_roadmap.forEach((phase: any, i: number) => {
                    lines.push(`#### Phase ${i + 1}: ${phase.phase_name ?? phase.name ?? ''}`);
                    if (phase.key_tasks?.length) {
                        phase.key_tasks.forEach((t: string) => lines.push(`- ${t}`));
                    }
                    lines.push('');
                });
            }
            lines.push('---\n');
        }

        // UI/UX
        if (ws.ui_ux_design) {
            lines.push('## UI/UX Design\n');
            lines.push('Full design specifications available in CLAUDE.md export.\n');
            lines.push('---\n');
        }

        // BUILDER CODE
        if (ws.builder_data?.files) {
            lines.push('## Generated Code\n');
            const files = ws.builder_data.files as Record<string, string>;
            Object.entries(files).forEach(([filename, code]) => {
                const ext = filename.split('.').pop() || '';
                lines.push(`### \`${filename}\``);
                lines.push('```' + ext);
                lines.push(code as string);
                lines.push('```\n');
            });
        }

        const content = lines.join('\n');
        const safeName = projectName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
        const filename = `sprint-${safeName}-${Date.now()}.md`;

        // Download
        try {
            const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Download failed:', err);
            // Fallback: open in new tab
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');
        }
    };


    const handleExportAIContext = () => {
        console.log('EXPORT TRIGGERED, workspace:', workspace);
        const workspaceObj = workspace as any;
        const exportName = workspaceObj?.name || workspaceObj?.raw_idea || "SprintFounders Project";
        const md = buildAIContext(workspaceObj, exportName);
        const blob = new Blob([md], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        a.download = `CLAUDE.md`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };


    if (loading) {
        return (
            <div className="flex flex-col h-screen overflow-hidden dark bg-background-dark items-center justify-center">
                <span className="text-white">Loading Workspace...</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden dark bg-[#030303] relative">
            {/* Global Background Grid & Scanlines */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none opacity-20 z-0" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.1)_50%),linear-gradient(to_right,rgba(255,255,255,0.01),transparent)] bg-[size:100%_4px,100%_100%] pointer-events-none z-0" />

            <Header
                name={workspace?.name as string | undefined}
                activeTab={activeTab}
                isBusy={isSystemBusy}
                onChangeTab={setActiveTab}
                onCopy={() => sprintBoardRef.current?.handleCopy()}
                onExportBusinessReport={() => handleExportBusinessReport()}
                onExportAIContext={() => handleExportAIContext()}
                onUpdateName={async (newName) => {
                    setWorkspace((prev: Workspace | null) => prev ? { ...prev, name: newName } : null);
                    try {
                        const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json", ...authHeaders },
                            body: JSON.stringify({ name: newName }),
                        });
                        if (!res.ok) console.error("Failed to update workspace name");
                    } catch (error) {
                        console.error("Error updating name:", error);
                    }
                }}
            />

            <div className="flex flex-1 relative overflow-hidden z-10">
                <SidebarNav
                    key={`sidebar-lock-${workspace?.is_idea_locked}`}
                    workspaceId={id}
                    isBusy={isSystemBusy}
                    onStopCurrentAgent={handleAbortCurrentAgent}
                    activeAgentName={activeAgentName}
                    onChangeAgentName={(name) => {
                        handleSetAgent(name);
                        if (name === "Archives") {
                            setActiveTab("archives");
                        } else {
                            setActiveTab("sprint_board");
                        }
                    }}
                    isResearchValidated={!!workspace?.is_research_validated}
                    isCFOValidated={!!workspace?.is_cfo_validated}
                    isVCValidated={!!workspace?.is_vc_validated}
                    isArchitectValidated={!!workspace?.is_architect_validated}
                    isUIUXValidated={!!workspace?.is_uiux_validated}
                    market_research={workspace?.market_research}
                    financial_model={workspace?.financial_model}
                    vc_analysis={workspace?.vc_analysis}
                    product_architecture={workspace?.product_architecture}
                    ui_ux_design={workspace?.ui_ux_design}
                    currentPhase={workspace?.current_phase as string}
                    isResearching={isResearching}
                    isCFOing={isCFOing}
                    isVCing={isVCing}
                    isArchitecting={isArchitecting}
                    isUIUXing={isUIUXing}
                    isBuilding={isBuilding}
                />

                <div className="flex-1 flex flex-col relative bg-[#030303]/50 ml-[46px] overflow-hidden">
                    {activeTab === "sprint_board" && (
                        <div className={`h-full flex flex-col transition-opacity duration-150 ease-in-out ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
                            {activeAgentName === "Home" ? (
                                <SummaryView
                                    workspace={workspace}
                                    onContinueSprint={(phase) => {
                                        let targetAgent = "Market Research";
                                        if (phase.includes("CFO") || phase.includes("Virtual CFO")) targetAgent = "CFO";
                                        else if (phase.includes("VC") || phase.includes("Simulator")) targetAgent = "VC Simulator";
                                        else if (phase.includes("Architect") || phase.includes("Architecture")) targetAgent = "Architect";
                                        else if (phase.includes("UI/UX")) targetAgent = "UI/UX";
                                        else if (phase.includes("Builder") || phase.includes("MVP")) targetAgent = "Builder";

                                        handleSetAgent(targetAgent);
                                    }}
                                />
                            ) : (
                                <SprintBoard
                                    ref={sprintBoardRef}
                                    workspaceId={id}
                                    workspaceName={workspace?.name as string | undefined}
                                    rawIdea={workspace?.raw_idea as string | undefined}
                                    marketResearch={workspace?.market_research}
                                    productArchitecture={workspace?.product_architecture}
                                    financialModel={workspace?.financial_model}
                                    vcAnalysis={workspace?.vc_analysis}
                                    uiUXDesign={workspace?.ui_ux_design}
                                    builderData={workspace?.builder_data}
                                    ideaHistory={workspace?.idea_history || []}
                                    isResearching={isResearching}
                                    isArchitecting={isArchitecting}
                                    isUIUXing={isUIUXing}
                                    isCFOing={isCFOing}
                                    isVCing={isVCing}
                                    isBuilding={isBuilding}
                                    // Validation Gates
                                    isResearchValidated={!!workspace?.is_research_validated}
                                    isCFOValidated={!!workspace?.is_cfo_validated}
                                    isVCValidated={!!workspace?.is_vc_validated}
                                    isArchitectValidated={!!workspace?.is_architect_validated}
                                    isUIUXValidated={!!workspace?.is_uiux_validated}
                                    activeAgentName={activeAgentName}
                                    onChangeAgentName={(name) => setActiveAgentName(name)}
                                    onRunResearch={handleRunResearch}
                                    onRunArchitect={handleRunArchitect}
                                    onRunUIUX={handleRunUIUX}
                                    onRunCFO={handleRunCFO}
                                    onRunVC={handleRunVC}
                                    onRunVCPivot={handleRunVCPivot}
                                    onStrategicPivot={handleStrategicPivot}
                                    onRunBuild={handleRunBuild}
                                    onFixBuild={handleFixBuild}
                                    onRunIteration={handleRunIteration}
                                    onRunNextPhase={handleRunNextPhase}
                                    onLockIdea={handleLockState}
                                    onFinalizeArchitecture={handleFinalizeArchitecture}
                                    onUpdateWorkspace={(workspace) => setWorkspace(workspace)}
                                    onCancelResearch={() => activeAbortControllerRef.current?.abort()}
                                    onStopCurrentAgent={handleAbortCurrentAgent}
                                    isWorkspaceBusy={isWorkspaceBusy}
                                    setIsWorkspaceBusy={setIsWorkspaceBusy}
                                    pivotMessage={pivotMessage}
                                    onProceed={handleProceed}
                                    onReAnalyze={handleReAnalyze}
                                    onGlobalPivot={handleGlobalPivot}
                                />
                            )}
                        </div>
                    )}
                    {activeTab === "archives" && (
                        <ArchivesView
                            workspaceId={id}
                            activityLog={(workspace?.activity_log as any[]) || []}
                            onRestoreVersion={handleRestoreVersion}
                            currentIdea={workspace?.raw_idea as string}
                            isBusy={isSystemBusy}
                        />
                    )}
                    {activeTab === "settings" && <SettingsView />}

                    <footer className="h-8 bg-[#030303]/80 border-t border-white/[0.05] flex items-center justify-between px-6 z-30 shrink-0 backdrop-blur-xl">
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                {isSystemBusy ? (
                                    <button
                                        onClick={handleAbortCurrentAgent}
                                        className="flex items-center gap-2 group cursor-pointer"
                                        title="Click to stop current agent"
                                    >
                                        <div className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                                        <span className="text-[8px] font-black text-amber-500 uppercase tracking-[0.2em] font-data">
                                            Processing...
                                        </span>
                                        <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em] font-data opacity-0 group-hover:opacity-100 transition-opacity">
                                            (click to stop)
                                        </span>
                                        <div className="size-3 rounded-full border border-amber-500/40 text-amber-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[8px] font-black ml-1">
                                            ✕
                                        </div>
                                    </button>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em] font-data">
                                            System Nominal
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className="w-px h-3 bg-white/5" />
                            <div className="flex items-center gap-2 text-white/20">
                                <span className="text-[8px] font-black uppercase tracking-[0.2em] font-data">Workspace:</span>
                                <span className="text-[8px] font-bold font-data truncate max-w-[100px]">{id}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em] font-data">Active Agent:</span>
                                <span className="text-[8px] font-bold text-[#0070f3] font-data uppercase">{activeAgentName}</span>
                            </div>
                            <div className="w-px h-3 bg-white/5" />
                            <div className="flex items-center gap-2">
                                <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em] font-data">Uplink:</span>
                                <span className="text-[8px] font-bold text-white/60 font-data">Secure</span>
                            </div>
                        </div>
                    </footer>
                </div>
                
                {/* Global Toast Notification for Aborts */}
                {toastMessage && (
                    <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[9999] animate-in fade-in slide-in-from-bottom-5 duration-300">
                        <div className="px-6 py-4 bg-zinc-900 border border-white/5 rounded-xl shadow-none flex items-center gap-3">
                            <div className="size-2 rounded-full bg-red-500 animate-pulse" />
                            <span className="text-white font-black text-sm tracking-wide">{toastMessage}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
