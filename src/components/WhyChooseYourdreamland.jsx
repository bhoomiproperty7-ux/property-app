import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import WhyChooseBenefitsGrid from "@/components/WhyChooseBenefitsGrid";

export default function WhyChooseYourdreamland() {
  return (
    <section className="w-full py-6 sm:py-8">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">

        {/* ================= HEADER ================= */}
        <div className="mx-auto max-w-3xl text-center">
          {/* Label */}
          <div className="mb-4 flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4 text-[#c41920]" />

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#c41920]">
              Your Trusted Property Partner
            </span>
          </div>
          {/* Heading */}
          <h2 className="text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl lg:text-[42px]">
            Why Choose{" "}
            <span className="text-[#c41920]">
              Yourdreamland
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
            Everything you need to make a smarter property decision,
            all in one trusted destination.
          </p>
        </div>

        {/* ================= MAIN AREA ================= */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-7 lg:grid-cols-[0.75fr_1.25fr]">

          {/* ================= LEFT CARD ================= */}
          <div className="relative min-w-0 w-full overflow-hidden rounded-2xl bg-[#171717] p-6 sm:p-8">

            {/* Decorative circles */}
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#c41920]/20" />

            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full border border-[#c41920]/10" />

            <div className="relative z-10 flex h-full flex-col justify-between gap-6">

              <div>

                {/* Icon */}
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#c41920]/20 border border-[#c41920]/30 shadow-inner">
                  <ShieldCheck className="h-7 w-7 text-[#ff4d4f]" />
                </div>

                <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#ff4d4f]">
                  Property Search Made Easy
                </p>

                <h3 className="mt-2.5 max-w-md text-3xl font-bold leading-tight text-white sm:text-[34px]">
                  Find the right property with confidence.
                </h3>

                <p className="mt-4 max-w-md text-sm leading-6 text-white/80">
                  From discovering the right location to exploring premium
                  projects, get verified details, transparent pricing, and local
                  market expertise to make a smarter property decision.
                </p>

                <p className="mt-3 max-w-md text-sm leading-6 text-white/65">
                  Yourdreamland connects buyers, families, and investors directly
                  with genuine residential and commercial listings across prime
                  city corridors.
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                  {[
                    "100% owner & RERA-checked project details",
                    "Direct dealer & builder connections",
                    "Dedicated support from shortlisting to loan",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs sm:text-sm text-white/80">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d4f]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">

                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-2xl font-bold text-[#ff4d4f]">
                    10K+
                  </p>

                  <p className="mt-1 text-xs text-white/60">
                    Property Listings
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-2xl font-bold text-[#ff4d4f]">
                    500+
                  </p>

                  <p className="mt-1 text-xs text-white/60">
                    Projects
                  </p>
                </div>

              </div>
            </div>
          </div>

          {/* ================= RIGHT GRID / MOBILE SLIDER ================= */}
          <WhyChooseBenefitsGrid />
        </div>

        {/* ================= BOTTOM CTA ================= */}
        <div className="relative mt-8 overflow-hidden rounded-2xl border border-red-100 bg-red-50/30">

          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full border border-[#c41920]/10" />

          <div className="relative z-10 flex flex-col gap-5 px-6 py-7 sm:px-9 lg:flex-row lg:items-center lg:justify-between lg:px-10">

            <div className="flex items-start gap-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#c41920]">
                <CheckCircle2 className="h-5 w-5 text-white" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#171717]">
                  Ready to find your dream property?
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Explore verified properties and premium projects today.
                </p>
              </div>

            </div>

            <Link href="/properties" className="group flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#c41920] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#a51319]">
              Explore Properties

              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

          </div>
        </div>

      </div>
    </section>
  );
}
