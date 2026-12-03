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
        {/* Gallery skeleton matching PropertyGallery layout */}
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

        {/* Main 1fr + 400px sidebar skeleton matching ListingDetailView */}
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="space-y-8 min-w-0">
            <div className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex gap-2">
                <div className="h-6 w-28 animate-pulse rounded-full bg-teal-50" />
                <div className="h-6 w-28 animate-pulse rounded-full bg-emerald-50" />
              </div>
              <div className="mt-5 h-8 w-3/4 animate-pulse rounded-lg bg-gray-200" />
              <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-gray-100" />
              <div className="mt-6 h-24 w-full animate-pulse rounded-2xl bg-amber-50/70" />
            </div>

            <div className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-7 shadow-sm">
              <div className="h-5 w-48 animate-pulse rounded bg-gray-200 mb-5" />
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((idx) => (
                  <div key={idx} className="h-20 animate-pulse rounded-2xl bg-gray-100" />
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-7 space-y-4 shadow-sm">
              <div className="h-5 w-28 animate-pulse rounded-full bg-rose-100" />
              <div className="h-7 w-44 animate-pulse rounded bg-gray-200" />
              <div className="h-16 w-full animate-pulse rounded-2xl bg-gray-100" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-emerald-100" />
              <div className="grid grid-cols-2 gap-2.5">
                <div className="h-11 animate-pulse rounded-xl bg-rose-100" />
                <div className="h-11 animate-pulse rounded-xl bg-gray-200" />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
