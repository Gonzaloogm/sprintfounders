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

    return lines.join("\n").trim();
}

function formatProductArchitecture(data: any): string {
    const lines: string[] = [];

    lines.push("# Product Architecture");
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
            lines.push(`### Phase ${idx + 1}: ${phase.phase_name} (${phase.duration})`);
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
