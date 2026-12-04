/** Marks a figure the founder did not give (DESIGN.md: "Honest by default"). */
export function EstimatedTag({ label }: { label: string }) {
  return (
    <span className="ml-2 inline-block rounded-[2px] border border-graphite px-1 align-middle font-sans text-[11px] leading-4 font-semibold text-graphite">
      {label}
    </span>
  );
}
