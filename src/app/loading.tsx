export default function Loading() {
  return (
    <div role="status" className="motion-safe:animate-pulse">
      <span className="sr-only">Loading page</span>
      <div className="mb-6 h-9 w-44 rounded-lg bg-muted" />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-card" />
        ))}
      </div>
      <div className="h-80 rounded-xl bg-card" />
    </div>
  );
}
