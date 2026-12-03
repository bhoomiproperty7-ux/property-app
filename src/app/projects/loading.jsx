export default function ProjectsLoading() {
  return (
    <main className="min-h-screen flex-1 bg-[#f7f7f3]">
      <section className="bg-[#111111] px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-6 w-36 animate-pulse rounded-full bg-white/15" />
          <div className="h-11 w-96 max-w-full animate-pulse rounded-lg bg-white/20" />
          <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-white/10" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-52 animate-pulse rounded-2xl border border-gray-200 bg-white p-6"
            />
          ))}
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
