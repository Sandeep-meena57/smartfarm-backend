export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`skeleton-shimmer rounded-[6px] ${className}`.trim()} aria-hidden="true" />;
}

export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div
      className={`rounded-[10px] border border-border bg-surface p-5 space-y-3 ${className}`.trim()}
      aria-busy="true"
    >
      <Skeleton className="h-5 w-1/3" />
      {Array.from({ length: lines }).map((_, idx) => (
        <Skeleton key={idx} className={`h-4 ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  );
}

export default Skeleton;
