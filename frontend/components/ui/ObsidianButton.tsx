import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ObsidianButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export default function ObsidianButton({ 
  children, 
  className, 
  variant = 'primary', 
  size = 'md',
  ...props 
}: ObsidianButtonProps) {
  const variants = {
    primary: "bg-primary-brand text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]",
    secondary: "bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white",
    ghost: "text-slate-500 hover:text-slate-200 transition-colors"
  };
  
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-6 py-2.5 text-sm",
    lg: "px-8 py-3 text-base"
  };

  return (
    <button 
      className={cn(
        "rounded-xl font-bold uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
