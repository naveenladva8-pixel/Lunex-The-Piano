import React from 'react';
import clsx from 'clsx';

interface SkeletonProps {
  className?: string;
  height?:    string | number;
  width?:     string | number;
  rounded?:   boolean;
}

export function Skeleton({ className, height, width, rounded }: SkeletonProps) {
  return (
    <div
      className={clsx('skeleton', rounded && 'rounded-full', className)}
      style={{ height, width }}
    />
  );
}

export function MessageSkeleton({ own }: { own?: boolean }) {
  return (
    <div className={clsx('flex gap-3 items-end mb-4', own && 'flex-row-reverse')}>
      <Skeleton rounded width={32} height={32} />
      <div className={clsx('flex flex-col gap-1.5', own ? 'items-end' : 'items-start')}>
        <Skeleton className="h-10 rounded-2xl" width={own ? 140 : 200} />
        <Skeleton className="h-8 rounded-2xl" width={own ? 100 : 160} />
      </div>
    </div>
  );
}

export function CardSkeleton({ lines = 2 }: { lines?: number }) {
  return (
    <div className="glass-card p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton rounded width={40} height={40} />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4" width="60%" />
          <Skeleton className="h-3" width="40%" />
        </div>
      </div>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="h-3" width={i === lines - 1 ? '70%' : '100%'} />
      ))}
    </div>
  );
}

export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-3 px-5 py-4">
      <Skeleton rounded width={42} height={42} />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4" width="55%" />
        <Skeleton className="h-3" width="38%" />
      </div>
      <Skeleton className="h-3 rounded" width={48} />
    </div>
  );
}

export default Skeleton;
