import React from "react";

export const Skeleton = ({ className = "" }: { className?: string }) => (
  <div 
    className={`animate-pulse bg-white/5 rounded-lg ${className}`} 
  />
);

export const SkeletonCard = () => (
  <div className="space-y-3 p-6 border border-white/5 rounded-xl">
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-3 w-2/3" />
    <Skeleton className="h-3 w-1/2" />
    <div className="pt-2 space-y-2">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-3/4" />
    </div>
  </div>
);

export const SkeletonMetric = () => (
  <div className="p-4 border border-white/5 rounded-xl space-y-2">
    <Skeleton className="h-3 w-1/2" />
    <Skeleton className="h-8 w-1/3" />
  </div>
);
