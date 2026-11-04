"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface SmartExpandableTextProps {
    summary: string;
    fullDetails?: string;
    className?: string;
}

/**
 * SmartExpandableText — True AI progressive disclosure.
 *
 * Shows the AI-generated `summary` by default.
 * On click, swaps to `fullDetails` (the full analysis).
 * Falls back to a plain <p> if `fullDetails` is empty (backward compatibility
 * with old workspace data that has a single string instead of nested objects).
 */
export default function SmartExpandableText({
    summary,
    fullDetails,
    className = "",
}: SmartExpandableTextProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    // Backward compatibility: if no full details exist, just show the summary.
    if (!fullDetails) {
        return <p className={`text-sm leading-relaxed text-slate-300 ${className}`}>{summary}</p>;
    }

    return (
        <div className="flex flex-col items-start w-full">
            <p className={`text-sm leading-relaxed text-slate-300 ${className}`}>
                {isExpanded ? fullDetails : summary}
            </p>
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="mt-3 text-xs font-semibold text-accent-cyan flex items-center gap-1 transition-colors hover:text-accent-cyan/80"
            >
                {isExpanded ? (
                    <>
                        <ChevronUp className="size-3.5" />
                        View Summary
                    </>
                ) : (
                    <>
                        <ChevronDown className="size-3.5" />
                        Read Full Analysis
                    </>
                )}
            </button>
        </div>
    );
}
