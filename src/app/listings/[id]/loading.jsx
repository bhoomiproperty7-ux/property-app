export default function ListingDetailLoading() {
  return (
    <main className="min-h-screen flex-1 bg-[#f8f9fa] pb-28 md:pb-20">
      <section className="border-b border-gray-200/70 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-rose-100" />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Gallery skeleton */}
        <div className="mb-8 flex flex-col gap-3 rounded-3xl border border-gray-200/80 bg-gray-900/5 p-2 sm:p-3 md:flex-row md:gap-4">
          <div className="h-[340px] flex-1 animate-pulse rounded-2xl bg-gray-200 sm:h-[420px] md:h-[500px] lg:h-[520px]" />
          <div className="flex gap-2.5 md:w-[220px] md:flex-col lg:w-[260px] xl:w-[280px]">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-[72px] w-[100px] shrink-0 animate-pulse rounded-xl bg-gray-200 sm:h-[84px] sm:w-[120px] md:h-[115px] md:w-full lg:h-[120px]"
              />
            ))}
          </div>
        </div>

        {/* Content + sidebar skeleton */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-3xl border border-gray-200 bg-white p-6">
              <div className="h-8 w-2/3 animate-pulse rounded-lg bg-gray-200" />
              <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-gray-100" />
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((idx) => (
                  <div key={idx} className="h-16 animate-pulse rounded-2xl bg-gray-100" />
                ))}
              </div>
            </div>
            <div className="h-48 animate-pulse rounded-3xl border border-gray-200 bg-white" />
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-3xl border border-gray-200 bg-white p-6 space-y-3">
              <div className="h-7 w-32 animate-pulse rounded bg-rose-100" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-rose-100" />
              <div className="grid grid-cols-2 gap-2.5">
                <div className="h-11 animate-pulse rounded-xl bg-gray-100" />
                <div className="h-11 animate-pulse rounded-xl bg-gray-100" />
              </div>
            </div>
            <div className="h-56 animate-pulse rounded-3xl border border-gray-200 bg-white" />
          </aside>
        </div>
      </div>
    </main>
  );
}
