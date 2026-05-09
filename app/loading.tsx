export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="h-44 animate-pulse rounded-card border border-border-soft bg-white/75" />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="h-56 animate-pulse rounded-card border border-border-soft bg-white/75" />
        <div className="h-56 animate-pulse rounded-card border border-border-soft bg-white/75" />
      </div>
    </div>
  );
}
