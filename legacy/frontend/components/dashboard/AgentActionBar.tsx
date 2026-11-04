import React from 'react';

interface AgentActionBarProps {
  primaryLabel: string;
  primaryIcon?: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  secondaryActions?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'danger' | 'warning';
    icon?: string;
  }[];
  hint?: string;
  isLoading?: boolean;
}

export const AgentActionBar = ({
  primaryLabel,
  onPrimary,
  primaryDisabled,
  secondaryActions = [],
  hint,
  isLoading
}: AgentActionBarProps) => (
  <div className="mt-8 pt-5 space-y-2.5 border-t border-white/[0.04]">
    {/* Primary action */}
    <button
      onClick={onPrimary}
      disabled={primaryDisabled || isLoading}
      className="
        flex items-center justify-between w-full
        px-6 py-3.5
        bg-white/[0.06] hover:bg-white/[0.09]
        border border-white/[0.12] hover:border-white/[0.2]
        rounded-xl
        transition-all duration-200
        disabled:opacity-30 disabled:cursor-not-allowed
        group
      "
    >
      <span className="text-xs font-black uppercase tracking-[0.15em] 
                       text-white/80 group-hover:text-white transition-colors">
        {isLoading ? 'Processing...' : primaryLabel}
      </span>

      <div className="flex items-center gap-2">
        {isLoading ? (
          <div className="size-3.5 border border-white/30 
                          border-t-white rounded-full animate-spin" />
        ) : (
          <div className="size-6 rounded-lg bg-primary-brand/20 
                          border border-primary-brand/30
                          flex items-center justify-center
                          group-hover:bg-primary-brand/30 
                          transition-colors">
            <span className="text-primary-brand text-xs">→</span>
          </div>
        )}
      </div>
    </button>

    {/* Secondary actions row */}
    {secondaryActions.length > 0 && (
      <div className="flex items-center gap-2 justify-center pt-1">
        {secondaryActions.map((action, i) => (
          <button
            key={i}
            onClick={action.onClick}
            className={`
              flex items-center gap-1.5 px-3 py-1.5
              text-[10px] font-bold uppercase tracking-widest
              rounded-lg border transition-all duration-200
              ${action.variant === 'danger'
                ? 'border-red-500/20 text-red-500/60 hover:text-red-400 hover:border-red-500/30'
                : action.variant === 'warning'
                ? 'border-amber-500/20 text-amber-500/60 hover:text-amber-400 hover:border-amber-500/30'
                : 'border-white/[0.08] text-white/30 hover:text-white/60 hover:border-white/15'
              }
            `}
          >
            {action.label}
          </button>
        ))}
      </div>
    )}

    {hint && (
      <p className="text-center text-[10px] text-white/15 
                    font-mono tracking-wider mt-2">
        {hint}
      </p>
    )}
  </div>
);
