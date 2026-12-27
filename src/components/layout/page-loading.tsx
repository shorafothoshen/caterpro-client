export function PageLoading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory px-4 py-20" role="status" aria-label="Loading">
      <div className="flex items-end gap-2" aria-hidden="true">
        <span className="steam-line h-7 w-1 rounded-full bg-saffron/70" />
        <span className="steam-line h-9 w-1 rounded-full bg-saffron" style={{ animationDelay: "0.25s" }} />
        <span className="steam-line h-7 w-1 rounded-full bg-saffron/70" style={{ animationDelay: "0.5s" }} />
      </div>
      <svg viewBox="0 0 48 32" className="mt-2 h-16 w-24 motion-safe:animate-pulse" fill="none" aria-hidden="true">
        <path d="M6 26a18 15 0 0 1 36 0" stroke="#6B1F2A" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="24" cy="8" r="2.4" fill="#E9A13B" />
        <path d="M3 29h42" stroke="#E9A13B" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <p className="mt-4 font-heading text-4xl font-semibold text-burgundy">CaterPro</p>
      <p className="mt-2 text-sm text-muted-warm">Setting the table for you...</p>
      <div className="mt-6 h-1.5 w-52 overflow-hidden rounded-full bg-[#F1E2CC]" aria-hidden="true">
        <div className="loading-bar h-full w-1/3 rounded-full bg-saffron" />
      </div>
    </div>
  );
}
