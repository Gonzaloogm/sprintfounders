import type { ReactNode } from "react";

const tones = {
  critic: "border-critic text-critic",
  founder: "border-founder text-founder",
} as const;

/**
 * A note in the margin: italic serif with a coloured left rule. The roman lead ("Low confidence.")
 * says what the note means, so it never depends on colour alone.
 */
export function MarginNote({
  tone,
  lead,
  children,
  className = "",
}: {
  tone: keyof typeof tones;
  lead: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`max-w-[65ch] border-l-2 pl-3 font-serif text-sm italic ${tones[tone]} ${className}`}
    >
      <strong className="font-semibold not-italic">{lead}</strong> {children}
    </p>
  );
}
