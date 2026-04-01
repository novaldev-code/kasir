export default function RootLoading() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6">
      <div className="skeleton-block h-16 w-full rounded-full" />
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div className="skeleton-block h-6 w-40" />
          <div className="skeleton-block h-24 w-full" />
          <div className="skeleton-block h-14 w-64" />
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="skeleton-block h-28 w-full" />
            ))}
          </div>
        </div>
        <div className="skeleton-block h-[420px] w-full" />
      </div>
    </main>
  );
}
