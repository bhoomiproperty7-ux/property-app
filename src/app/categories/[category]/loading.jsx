export default function CategoryLoading() {
  return (
    <main className="flex-1">
      <section className="bg-ink px-5 py-16 text-paper sm:px-8">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-3.5 w-40 animate-pulse rounded bg-white/15" />
          <div className="h-12 w-2/3 max-w-xl animate-pulse rounded-lg bg-white/20" />
          <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-white/10" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div className="space-y-2">
            <div className="h-3 w-24 animate-pulse rounded bg-rose-100" />
            <div className="h-8 w-56 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-gray-200" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                <div className="h-6 w-24 animate-pulse rounded bg-rose-100" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
