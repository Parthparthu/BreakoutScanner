import { cn } from '../../lib/utils';

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-white/5 border border-white/5",
        className
      )}
      {...props}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-6 border border-white/5 w-full">
      <Skeleton className="h-6 w-1/3 mb-4 rounded-full" />
      <Skeleton className="h-4 w-full mb-2 rounded-full" />
      <Skeleton className="h-4 w-5/6 rounded-full" />
    </div>
  );
}
