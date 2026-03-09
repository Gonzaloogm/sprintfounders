"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface ExpandableTextProps {
    text: string;
    clamp?: number;
    className?: string;
}

export function ExpandableText({ text, clamp = 3, className = "" }: ExpandableTextProps) {
    const [expanded, setExpanded] = useState(false);

    const clampClass = !expanded ? `line-clamp-${clamp}` : "";

    return (
        <div>
            <p className={`text-sm text-slate-300 leading-relaxed ${clampClass} ${className}`}>
                {text}
            </p>
            <button
                onClick={() => setExpanded(!expanded)}
                className="mt-2 flex items-center gap-1 text-xs text-slate-500 hover:text-accent-cyan transition-colors font-medium"
            >
                {expanded ? (
                    <>
                        <ChevronUp className="size-3" />
                        Show Less
                    </>
                ) : (
                    <>
                        <ChevronDown className="size-3" />
                        Read More
                    </>
                )}
            </button>
        </div>
    );
}
