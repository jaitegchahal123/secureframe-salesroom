export default function Loading() {
  return (
    <main className="loading-page" aria-label="Loading workspace">
      <div className="skeleton skeleton-heading" />
      <div className="skeleton skeleton-block" />
      <div className="skeleton-grid">
        {[1, 2, 3].map((n) => (
          <div className="skeleton skeleton-card" key={n} />
        ))}
      </div>
      <span className="sr-only" role="status">
        Loading your workspace…
      </span>
    </main>
  );
}
