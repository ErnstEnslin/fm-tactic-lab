export default function Loading() {
  return (
    <div role="status" className="motion-safe:animate-pulse">
      <span className="sr-only">Loading page</span>
      <div className="mb-6 h-9 w-44 rounded-lg bg-muted" />
      <div className="h-40 rounded-xl bg-card" />
    </div>
  );
}
