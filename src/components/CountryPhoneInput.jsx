"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ChevronDown, Search } from "lucide-react";
import {
  DEFAULT_PHONE_COUNTRY,
  PHONE_COUNTRIES,
  formatLengthRange,
  getDigitsOnly,
  getLivePhoneWarning,
  getPhoneCountry,
} from "@/lib/phoneCountries";

export default function CountryPhoneInput({
  id = "phone-input",
  name = "phone",
  countryIso = DEFAULT_PHONE_COUNTRY,
  onCountryChange,
  value = "",
  onChange,
  error = "",
  describedBy,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [limitNotice, setLimitNotice] = useState("");
  const wrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const limitTimerRef = useRef(null);

  const country = useMemo(() => getPhoneCountry(countryIso), [countryIso]);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PHONE_COUNTRIES;
    return PHONE_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.dialCode.includes(q.replace(/^\+/, ""))
    );
  }, [search]);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => searchInputRef.current?.focus(), 30);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    return () => {
      if (limitTimerRef.current) clearTimeout(limitTimerRef.current);
    };
  }, []);

  function triggerLimitNotice(msg) {
    setLimitNotice(msg);
    if (limitTimerRef.current) clearTimeout(limitTimerRef.current);
    limitTimerRef.current = setTimeout(() => setLimitNotice(""), 3200);
  }

  function handleDigitsChange(e) {
    let raw = e.target.value;
    let digits = getDigitsOnly(raw);

    // Strip pasted dial code prefix if user pasted "+91 9876543210"
    if (
      country.dialCode &&
      (raw.trim().startsWith("+") || digits.length > country.maxDigits) &&
      digits.startsWith(country.dialCode) &&
      digits.length - country.dialCode.length >= country.minDigits
    ) {
      digits = digits.slice(country.dialCode.length);
    }

    if (digits.length > country.maxDigits) {
      triggerLimitNotice(
        `Maximum ${country.maxDigits} digits allowed for ${country.name} (${country.dialCode ? `+${country.dialCode}` : "Intl"}).`
      );
      digits = digits.slice(0, country.maxDigits);
    } else if (limitNotice) {
      setLimitNotice("");
    }

    onChange?.(digits);
  }

  function handleSelectCountry(nextCountry) {
    setOpen(false);
    setSearch("");
    setLimitNotice("");
    onCountryChange?.(nextCountry.iso);
    const currentDigits = getDigitsOnly(value);
    if (currentDigits.length > nextCountry.maxDigits) {
      onChange?.(currentDigits.slice(0, nextCountry.maxDigits));
    }
  }

  const liveWarning = !error ? limitNotice || getLivePhoneWarning(value, country.iso) : "";
  const dialLabel = country.dialCode ? `+${country.dialCode}` : "INTL";

  return (
    <div ref={wrapRef} className="relative w-full">
      <div
        className={`flex items-stretch overflow-hidden rounded-xl border transition-all ${
          error
            ? "border-red-400 bg-white ring-2 ring-red-100"
            : liveWarning
            ? "border-amber-400 bg-white focus-within:border-[#c41920] focus-within:ring-2 focus-within:ring-[#c41920]/12"
            : compact
            ? "border-gray-200 bg-gray-50/70 focus-within:bg-white focus-within:border-[#c41920] focus-within:ring-2 focus-within:ring-[#c41920]/15"
            : "border-[#f1dedf] bg-[#faf7f7] hover:border-[#fda4af] focus-within:border-[#c41920] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#c41920]/12"
        }`}
      >
        {/* Country Selector Button */}
        <button
          type="button"
          onClick={() =>
            setOpen((prev) => {
              if (prev) setSearch("");
              return !prev;
            })
          }
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={`Select country code (current: ${country.name} ${dialLabel})`}
          className={`flex shrink-0 items-center gap-1.5 border-r border-[#f1dedf] px-2.5 sm:px-3 text-xs font-bold text-[#180e0f] transition hover:bg-red-50/60 focus:outline-none ${
            compact ? "py-2.5 bg-gray-100/70" : "h-[42px] sm:h-[44px] bg-white/70"
          }`}
        >
          <span className="inline-flex h-5 min-w-[24px] items-center justify-center rounded bg-[#fff1f2] px-1 text-[10px] font-extrabold tracking-tight text-[#c41920]">
            {country.iso}
          </span>
          <span className="text-slate-700">{dialLabel}</span>
          <ChevronDown
            size={13}
            className={`text-slate-400 transition-transform ${open ? "rotate-180 text-[#c41920]" : ""}`}
          />
        </button>

        {/* Numeric Phone Input */}
        <input
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={country.maxDigits + 4}
          placeholder={country.placeholder}
          value={value}
          onChange={handleDigitsChange}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`w-full min-w-0 bg-transparent px-3 text-sm text-[#180e0f] placeholder:text-slate-400 outline-none ${
            compact ? "py-2.5" : "h-[42px] sm:h-[44px]"
          }`}
        />
      </div>

      {/* Country Searchable Dropdown */}
      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-full min-w-[260px] overflow-hidden rounded-xl border border-[#fecdd3] bg-white shadow-2xl"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
            <Search size={14} className="shrink-0 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search country or +code..."
              className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none"
            />
          </div>
          <div className="max-h-56 overflow-y-auto p-1">
            {filteredCountries.length === 0 ? (
              <p className="px-3 py-2 text-xs text-slate-500">
                No matching country. Select &quot;Other Country (Intl)&quot;.
              </p>
            ) : (
              filteredCountries.map((c) => {
                const selected = c.iso === country.iso;
                return (
                  <button
                    key={c.iso}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSelectCountry(c)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      selected
                        ? "bg-[#fff1f2] font-bold text-[#c41920]"
                        : "font-medium text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="inline-flex w-9 shrink-0 items-center justify-center rounded bg-slate-100 py-0.5 text-[10px] font-bold text-slate-700">
                        {c.iso}
                      </span>
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-slate-500">
                      {c.dialCode ? `+${c.dialCode}` : "INTL"} · {c.maxDigits}d
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Limit / Rule helper or live warning */}
      {liveWarning ? (
        <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-amber-700" role="status">
          <AlertCircle size={13} className="mt-0.5 shrink-0 text-amber-600" />
          <span>{liveWarning}</span>
        </p>
      ) : !error ? (
        <p className="mt-1 text-[11px] text-slate-500">
          {country.name} ({dialLabel}) · {formatLengthRange(country)} ({getDigitsOnly(value).length}/{country.maxDigits})
        </p>
      ) : null}
    </div>
  );
}
