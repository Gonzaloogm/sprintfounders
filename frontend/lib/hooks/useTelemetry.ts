"use client";

import { useCallback } from "react";

export interface TelemetryPayload {
    type: string;
    message?: string;
    workspace_id: string;
}

export const useTelemetry = () => {
    const logEvent = useCallback(async (payload: TelemetryPayload) => {
        try {
            const API_BASE = "http://localhost:8000";
            await fetch(`${API_BASE}/api/v1/telemetry`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
        } catch (error) {
            console.error("Failed to log telemetry event:", error);
        }
    }, []);

    return { logEvent };
};
