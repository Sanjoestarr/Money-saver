/** Soft, slowly moving colour shapes behind the landing and login pages. */
export function BackgroundBlobs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="animate-blob absolute -top-24 -left-24 size-96 rounded-full bg-primary/20 blur-3xl" />
      <div
        className="animate-blob absolute top-40 -right-24 size-96 rounded-full bg-chart-3/15 blur-3xl"
        style={{ animationDelay: "-5s" }}
      />
      <div
        className="animate-blob absolute bottom-0 left-1/3 size-80 rounded-full bg-chart-2/15 blur-3xl"
        style={{ animationDelay: "-9s" }}
      />
    </div>
  );
}
