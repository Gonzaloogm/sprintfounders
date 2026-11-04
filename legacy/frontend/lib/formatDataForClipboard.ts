/**
 * formatDataForClipboard.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Converts raw JSON agent outputs into clean, human-readable Markdown strings
 * suitable for pasting into documents, Notion, Slack, etc.
 */

export function formatDataForClipboard(agentType: string, data: any): string {
    if (!data) return "";

    if (agentType === "market") {
        return formatMarketResearch(data);
    }

    if (agentType === "architect") {
        return formatProductArchitecture(data);
    }

    return JSON.stringify(data, null, 2);
}

function formatMarketResearch(data: any): string {
    const lines: string[] = [];

    lines.push("# Market Research Report");
    lines.push("");

    if (data.icp) {
        lines.push("## Ideal Customer Profile (ICP)");
        lines.push("");
        lines.push(data.icp);
        lines.push("");
    }

    if (data.market_size_estimation) {
        lines.push("## Market Size Estimation");
        lines.push("");
        lines.push(data.market_size_estimation);
        lines.push("");
    }

    if (data.competitors && Array.isArray(data.competitors)) {
        lines.push("## Competitor Analysis");
        lines.push("");
        data.competitors.forEach((comp: any, idx: number) => {
            lines.push(`### ${idx + 1}. ${comp.name}`);
            lines.push(`* **Weakness:** ${comp.weakness}`);
            lines.push("");
        });
    }

    if (data.strategic_differentiators && Array.isArray(data.strategic_differentiators)) {
        lines.push("## Strategic Differentiators");
        lines.push("");
        data.strategic_differentiators.forEach((diff: string) => {
            lines.push(`* ${diff}`);
        });
        lines.push("");
    }

    if (data.viability_scoring) {
        const vs = data.viability_scoring;
        const score = (vs.pain_score || 0) + (vs.saturation_score || 0) + (vs.technical_score || 0) + (vs.monetization_score || 0);
        const level = score >= 80 ? "High" : score >= 60 ? "Moderate" : "Low";
        lines.push("## Viability Assessment");
        lines.push("");
        lines.push(`**Score:** ${score}/100 (${level})`);
        if (vs.viability_notes) {
            lines.push(`**Notes:** ${vs.viability_notes}`);
        }
        lines.push("");
    }

    return lines.join("\n").trim();
}

function formatProductArchitecture(data: any): string {
    const lines: string[] = [];

    lines.push("# Product Architecture Report");
    lines.push("");

    if (data.mvp_scope) {
        lines.push("## MVP Scope");
        lines.push("");
        lines.push(data.mvp_scope);
        lines.push("");
    }

    if (data.tech_stack && Array.isArray(data.tech_stack)) {
        lines.push("## Tech Stack");
        lines.push("");
        lines.push(data.tech_stack.join(", "));
        lines.push("");
    }

    if (data.roadmap && Array.isArray(data.roadmap)) {
        lines.push("## Development Roadmap");
        lines.push("");
        data.roadmap.forEach((phase: any, idx: number) => {
            // Avoid duplicating "Phase N:" if phase_name already contains it
            const name = phase.phase_name || "";
            const hasPhasePrefix = /^Phase\s+\d/i.test(name);

            let title = hasPhasePrefix ? name : `Phase ${idx + 1}: ${name}`;
            if (phase.duration && !name.toLowerCase().includes(phase.duration.toLowerCase())) {
                title += ` (${phase.duration})`;
            }

            lines.push(`### ${title}`);
            lines.push("");
            if (phase.key_tasks && Array.isArray(phase.key_tasks)) {
                phase.key_tasks.forEach((task: string, tIdx: number) => {
                    lines.push(`${tIdx + 1}. ${task}`);
                });
            }
            lines.push("");
        });
    }

    return lines.join("\n").trim();
}
