export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-4 w-72 animate-pulse rounded bg-gray-100" />
        </div>
        <div className="h-10 w-56 animate-pulse rounded-xl bg-gray-200" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div key={idx} className="h-24 animate-pulse rounded-2xl border border-gray-200/80 bg-white p-5" />
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white">
        <div className="h-11 bg-slate-50 border-b border-gray-100" />
        <div className="divide-y divide-gray-100 p-4 space-y-4">
          {[1, 2, 3, 4, 5].map((idx) => (
            <div key={idx} className="h-12 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
