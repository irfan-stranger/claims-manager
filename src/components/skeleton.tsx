interface SkeletonProps {
  rows?: number;
}

export function Skeleton({ rows = 6 }: SkeletonProps) {
  return (
    <div role="status" aria-label="Loading claims" className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 animate-pulse rounded bg-slate-200" />
      ))}
    </div>
  );
}