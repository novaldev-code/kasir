export default function AppLoading() {
  return (
    <div className="space-y-6">
      <div className="skeleton-block h-40 w-full" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton-block h-36 w-full" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.95fr)]">
        <div className="skeleton-block h-[360px] w-full" />
        <div className="space-y-6">
          <div className="skeleton-block h-56 w-full" />
          <div className="skeleton-block h-56 w-full" />
        </div>
      </div>
    </div>
  );
}
