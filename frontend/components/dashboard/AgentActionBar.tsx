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
  <div className="mt-10 pt-6 border-t border-white/[0.06] space-y-3">
    {/* Secondary actions row */}
    {secondaryActions.length > 0 && (
      <div className="flex items-center gap-3 justify-center">
        {secondaryActions.map((action, i) => (
          <button
            key={i}
            onClick={action.onClick}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl 
                       text-[11px] font-black uppercase tracking-widest 
                       border transition-all duration-200
                       ${action.variant === 'danger' 
                         ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' 
                         : action.variant === 'warning'
                         ? 'border-amber-500/30 text-amber-400 hover:bg-amber-500/10'
                         : 'border-white/10 text-white/50 hover:text-white hover:border-white/20'
                       }`}
          >
            {action.label}
          </button>
        ))}
      </div>
    )}

    {/* Primary action */}
    <button
      onClick={onPrimary}
      disabled={primaryDisabled || isLoading}
      className="w-full py-4 px-8 bg-primary-brand text-white 
                 text-sm font-black uppercase tracking-widest 
                 rounded-xl hover:opacity-90 active:scale-[0.99]
                 transition-all duration-200 disabled:opacity-40
                 disabled:cursor-not-allowed flex items-center 
                 justify-center gap-3"
    >
      {isLoading ? (
        <>
          <div className="size-4 border-2 border-white/30 
                          border-t-white rounded-full animate-spin" />
          Processing...
        </>
      ) : (
        <>
          {primaryLabel}
          <span className="text-lg">→</span>
        </>
      )}
    </button>

    {hint && (
      <p className="text-center text-[11px] text-white/20 font-mono">
        {hint}
      </p>
    )}
  </div>
);
