export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8" aria-label="Loading">
      <div className="h-[320px] w-full animate-pulse rounded-2xl bg-gray-100 sm:h-[400px]" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border border-gray-200 bg-white p-3">
            <div className="aspect-square rounded-lg bg-gray-100" />
            <div className="mt-3 h-4 rounded bg-gray-100" />
            <div className="mt-2 h-4 w-1/2 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    </main>
  );
}
