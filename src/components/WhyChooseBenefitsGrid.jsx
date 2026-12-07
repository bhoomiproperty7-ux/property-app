"use client";

import { useEffect, useRef, useState } from "react";
import {
  Search,
  BadgeCheck,
  MapPin,
  Building2,
  Users,
  Headphones,
  CheckCircle2,
} from "lucide-react";

const benefits = [
  {
    icon: Search,
    title: "Verified Properties",
    description:
      "Explore genuine property listings with verified project and property information.",
  },
  {
    icon: BadgeCheck,
    title: "Trusted Developers",
    description:
      "Discover projects from reputed and established builders across Delhi NCR.",
  },
  {
    icon: MapPin,
    title: "Prime Locations",
    description:
      "Find properties in the most sought-after residential and commercial locations.",
  },
  {
    icon: Building2,
    title: "Wide Property Choice",
    description:
      "Apartments, villas, plots, commercial spaces and luxury properties under one roof.",
  },
  {
    icon: Users,
    title: "Expert Assistance",
    description:
      "Get professional guidance to help you find a property that fits your needs.",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    description:
      "Our team is available to assist you throughout your property search journey.",
  },
];

function BenefitCard({ item }) {
  const Icon = item.icon;
  return (
    <div className="group flex h-full flex-col justify-between rounded-xl border border-gray-100 bg-white p-6 shadow-[0_4px_18px_rgba(0,0,0,0.045)] transition-all duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_15px_35px_rgba(196,25,32,0.08)]">
      <div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-red-100 bg-red-50 transition-all duration-300 group-hover:border-[#c41920] group-hover:bg-[#c41920]">
          <Icon className="h-5 w-5 text-[#c41920] transition-colors duration-300 group-hover:text-white" />
        </div>

        <h3 className="mt-5 text-lg font-bold text-[#171717] transition-colors group-hover:text-[#c41920]">
          {item.title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          {item.description}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
        <CheckCircle2 className="h-4 w-4 text-[#c41920]" />
        <span className="text-[11px] font-semibold text-gray-400">
          Trusted Experience
        </span>
      </div>
    </div>
  );
}

export default function WhyChooseBenefitsGrid() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % benefits.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [paused]);

  const handleTouchStart = (e) => {
    setPaused(true);
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    if (startX !== null && endX !== null) {
      const delta = startX - endX;
      if (Math.abs(delta) > 40) {
        setActiveIndex((prev) =>
          delta > 0
            ? (prev + 1) % benefits.length
            : (prev - 1 + benefits.length) % benefits.length,
        );
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  return (
    <>
      {/* Mobile View (< 640px): 3-second auto-sliding carousel */}
      <div
        className="min-w-0 w-full overflow-hidden sm:hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="w-full overflow-hidden py-1">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {benefits.map((item) => (
              <div key={item.title} className="w-full min-w-full shrink-0 px-0.5">
                <BenefitCard item={item} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2" aria-label="Benefits slide pagination">
          {benefits.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Show ${item.title}`}
              aria-current={activeIndex === idx ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeIndex === idx
                  ? "w-6 bg-[#c41920]"
                  : "w-2 bg-gray-300 hover:bg-red-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Tablet & Desktop View (>= 640px): Preserved 2x3 Grid */}
      <div className="hidden grid-cols-1 gap-4 sm:grid sm:grid-cols-2">
        {benefits.map((item) => (
          <BenefitCard key={item.title} item={item} />
        ))}
      </div>
    </>
  );
}
