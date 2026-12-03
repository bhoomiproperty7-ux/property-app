export default function PropertiesLoading() {
  return (
    <main className="min-h-screen flex-1 bg-slate-50 pb-24 md:pb-16">
      <section className="border-b border-[#fecdd3]/60 bg-gradient-to-b from-[#fff1f2]/50 to-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="h-3.5 w-24 animate-pulse rounded bg-gray-200" />
          <div className="mt-3 h-9 w-72 animate-pulse rounded-lg bg-gray-200" />
          <div className="mt-2 h-4 w-44 animate-pulse rounded bg-gray-200" />
          <div className="mt-5 flex gap-2">
            <div className="h-11 flex-1 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-11 w-24 animate-pulse rounded-xl bg-rose-100" />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl items-start gap-7 px-4 py-6 sm:px-6 lg:grid-cols-[322px_minmax(0,1fr)]">
        <aside className="hidden rounded-2xl border border-[#fecdd3]/70 bg-white p-5 shadow-sm lg:block">
          <div className="mb-5 flex items-center justify-between">
            <div className="h-5 w-16 animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-14 animate-pulse rounded bg-rose-100" />
          </div>
          <div className="space-y-5">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="space-y-2">
                <div className="h-3 w-20 animate-pulse rounded bg-gray-200" />
                <div className="h-10 w-full animate-pulse rounded-xl bg-gray-100" />
              </div>
            ))}
            <div className="h-11 w-full animate-pulse rounded-xl bg-rose-100" />
          </div>
        </aside>

        <section className="pr-1 sm:pr-2">
          <div className="mb-5 flex items-center justify-between">
            <div className="h-7 w-36 animate-pulse rounded-full bg-rose-50" />
            <div className="h-9 w-36 animate-pulse rounded-xl bg-gray-200" />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="aspect-[4/3] w-full animate-pulse bg-gray-200" />
                <div className="space-y-3 p-4">
                  <div className="flex justify-between">
                    <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-14 animate-pulse rounded-full bg-gray-100" />
                  </div>
                  <div className="h-6 w-24 animate-pulse rounded bg-rose-100" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="h-8 animate-pulse rounded-xl bg-gray-100" />
                    <div className="h-8 animate-pulse rounded-xl bg-rose-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
