"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Home,
  Users,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import defaultBhk from "@/data/bhkLifestyle.json";

export default function BHKLifestyle() {
  const [bhkOptionsList, setBhkOptionsList] = useState(defaultBhk);
  const [activeBhk, setActiveBhk] = useState("3 BHK");

  useEffect(() => {
    fetch("/api/admin/bhk-lifestyle")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.bhkOptions) && data.bhkOptions.length > 0) {
          setBhkOptionsList(data.bhkOptions);
          setActiveBhk((prev) => {
            const exists = data.bhkOptions.some((b) => b.id === prev);
            return exists ? prev : data.bhkOptions[0].id;
          });
        }
      })
      .catch(() => {});
  }, []);

  const selected =
    bhkOptionsList.find((item) => item.id === activeBhk) || bhkOptionsList[0] || defaultBhk[0];

  if (!bhkOptionsList.length) return null;

  return (
    <section className="w-full bg-[#f7f6f3] py-16 sm:py-20 lg:py-12">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">

        {/* ================= HEADER ================= */}
        <div className="mx-auto max-w-3xl text-center">

          {/* Label */}
          <div className="mb-4 flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4 text-[#c41920]" />

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#c41920]">
              Find Your Perfect Home
            </span>
          </div>

          {/* Heading */}
          <h2 className="text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl lg:text-[42px]">
            Which BHK suits your{" "}
            <span className="text-[#c41920]">
              lifestyle best?
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
            Choose your preferred home size and discover the lifestyle,
            space and property type that fits you best.
          </p>
        </div>

        {/* ================= BHK TABS ================= */}
        <div className="mt-10 flex flex-wrap justify-center gap-2 sm:gap-3">

          {bhkOptionsList.map((bhk) => (
            <button
              key={bhk.id}
              onClick={() => setActiveBhk(bhk.id)}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-300 sm:px-7 ${activeBhk === bhk.id
                  ? "border-[#c41920] bg-[#c41920] text-white shadow-md"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#c41920] hover:text-[#c41920]"
                }`}
            >
              {bhk.id}
            </button>
          ))}
        </div>

        {/* ================= MAIN CONTENT ================= */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#e7e2d8] bg-white shadow-[0_8px_35px_rgba(0,0,0,0.06)]">

          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">

            {/* ================= LEFT VISUAL ================= */}
            <div className="relative min-h-[360px] overflow-hidden bg-[#171717] lg:min-h-[470px]">

              {/* Background */}
              <img
                src={selected.image || "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1200&q=90"}
                alt={`${selected.id} luxury home`}
                className="absolute inset-0 h-full w-full object-cover opacity-60 transition-all duration-500"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/10" />

              {/* Decorative */}
              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full border border-[#c41920]/25" />

              <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-10">

                {/* BHK */}
                <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-white/20 bg-black/35 backdrop-blur-md">
                  <span className="text-2xl font-black text-[#ff4d4f]">
                    {selected.id.replace(" BHK", "")}
                    <span className="text-sm"> BHK</span>
                  </span>
                </div>

                <h3 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
                  {selected.title}
                </h3>

                <p className="mt-2 text-sm font-medium text-[#ff4d4f]">
                  {selected.subtitle}
                </p>

                {/* Size */}
                <div className="mt-6 flex items-center gap-2 text-sm text-white/70">
                  <Home className="h-4 w-4 text-[#ff4d4f]" />
                  Typical Size:{" "}
                  <span className="font-semibold text-white">
                    {selected.size}
                  </span>
                </div>
              </div>
            </div>

            {/* ================= RIGHT CONTENT ================= */}
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">

              {/* Ideal For */}
              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-50 border border-red-100">
                  <Users className="h-5 w-5 text-[#c41920]" />
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                    Ideal For
                  </p>

                  <p className="text-base font-bold text-[#171717]">
                    {selected.idealFor}
                  </p>
                </div>
              </div>

              {/* Features List */}
              <div className="mt-7 space-y-3">
                {selected.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#c41920]" />

                    <span className="text-sm font-medium text-gray-700">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              {/* Lifestyle Description */}
              <div className="mt-8 rounded-xl border border-gray-100 bg-[#fafafa] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Lifestyle Perspective
                </p>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {selected.lifestyle}
                </p>
              </div>

              {/* Price Guidance */}
              <div className="mt-7 flex items-center justify-between border-t border-gray-100 pt-6">
                <div>
                  <span className="text-xs text-gray-400">
                    Price Guidance
                  </span>

                  <p className="text-xl font-bold text-[#171717]">
                    {selected.priceRange}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-gray-400">
                    Growth Potential
                  </span>

                  <p className="text-sm font-semibold text-green-600">
                    High Demand Category
                  </p>
                </div>
              </div>

              {/* CTA */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                {/* BHK Bedrooms query param: Extract numeric bedrooms or pass search */}
                <Link
                  href={
                    (() => {
                      const match = selected.id.match(/^(\d+)/);
                      if (match) {
                        return `/properties?bedrooms=${match[1]}`;
                      }
                      return `/properties?search=${encodeURIComponent(selected.id)}`;
                    })()
                  }
                  className="group flex items-center justify-center gap-2 rounded-lg bg-[#c41920] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#a51319]"
                >
                  Explore {selected.id} Properties

                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <Link href="/properties" className="group flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#c41920] hover:text-[#c41920]">
                  View All

                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

              </div>
            </div>
          </div>
        </div>

        {/* ================= BOTTOM MESSAGE ================= */}
        <div className="mt-7 flex flex-col items-center justify-center gap-2 text-center sm:flex-row">

          <Home className="h-4 w-4 text-[#c41920]" />

          <p className="text-sm text-gray-500">
            Not sure which BHK is right for you?
          </p>

          <button className="text-sm font-bold text-[#c41920] underline underline-offset-4 hover:text-[#a51319]">
            Get personalised recommendations
          </button>

        </div>

      </div>
    </section>
  );
}
