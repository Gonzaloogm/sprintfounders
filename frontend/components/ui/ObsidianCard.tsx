import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ObsidianCardProps {
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
  onClick?: () => void;
}

export default function ObsidianCard({ 
  children, 
  className, 
  animate = true,
  onClick 
}: ObsidianCardProps) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl p-0 transition-all duration-500",
        animate && "hover:border-white/[0.1] hover:bg-white/[0.03]",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
}

export function ObsidianCardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("p-8 pb-4", className)}>{children}</div>;
}

export function ObsidianCardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-8 py-4", className)}>{children}</div>;
}

export function ObsidianCardFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("p-8 pt-4 border-t border-white/5", className)}>{children}</div>;
}
