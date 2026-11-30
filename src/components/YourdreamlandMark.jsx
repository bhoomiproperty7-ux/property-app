export default function BhoomiMark({ compact = false, light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e11d48] via-[#c41920] to-[#8e1016] text-white shadow-md shadow-[#c41920]/25 ring-1 ring-white/20" aria-hidden="true">
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
          {/* Villa & Land Outline */}
          <path d="M5 14 L16 5 L27 14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 13.5 V25 H24 V13.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Dream arch */}
          <path d="M13 25 V18 Q16 15 19 18 V25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Sun / Dream Star Accent */}
          <circle cx="16" cy="4.2" r="1.4" fill="#fde047" />
        </svg>
      </span>
      {!compact && (
        <div className="flex flex-col">
          <span className={`font-display text-xl font-black tracking-tight leading-none ${light ? "text-paper" : "text-ink"}`}>
            YOUR<span className="text-[#c41920]">DREAMLAND</span>
          </span>
          <span className={`text-[8.5px] font-bold tracking-[0.22em] uppercase mt-0.5 ${light ? "text-paper/70" : "text-[#8e1016]"}`}>
            Real Estate
          </span>
        </div>
      )}
    </div>
  );
}
