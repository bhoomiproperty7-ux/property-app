"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import YourdreamlandMark from "@/components/YourdreamlandMark";
import { useAuth } from "@/components/AuthProvider";
import {
  Search,
  MapPin,
  ChevronDown,
  Menu,
  X,
  User,
  Heart,
  Plus,
  Phone,
  Lock,
  Mic,
  Map as MapIcon,
  ChevronsUpDown,
} from "lucide-react";

const searchTabs = [
  { label: "Cities", key: "Cities" },
  { label: "Apartments", key: "Apartments" },
  { label: "Branded", key: "Branded" },
  { label: "Luxury", key: "Luxury" },
  { label: "Commercial", key: "Commercial" },
  { label: "Rental", key: "Rental" },
  { label: "Villas", key: "Villas" },
  { label: "Plots / Land", key: "Plots" },
  { label: "Farmhouses", key: "Farmhouses" },
];

const propertyTypeOptions = [
  { label: "All Types", value: "" },
  { label: "Apartment / Flat", value: "FLAT" },
  { label: "Independent House", value: "HOUSE" },
  { label: "Luxury Villa", value: "VILLA" },
  { label: "Plots / Land", value: "PLOT" },
  { label: "Commercial Space", value: "COMMERCIAL" },
  { label: "Builder Floor", value: "BUILDER_FLOOR" },
  { label: "Farmhouse", value: "FARMHOUSE" },
];

const locationsData = {
  Gurugram: [
    "Golf Course Road",
    "Golf Course Extension",
    "Sector 54",
    "Sector 56",
    "Sector 65",
    "Sector 68",
    "Sector 79",
    "Dwarka Expressway",
    "Sohna Road",
  ],
  Delhi: [
    "Dwarka",
    "Rohini",
    "Pitampura",
    "Janakpuri",
    "Saket",
    "Vasant Kunj",
    "Greater Kailash",
    "Rajouri Garden",
  ],
  Noida: [
    "Sector 15",
    "Sector 18",
    "Sector 50",
    "Sector 62",
    "Sector 75",
    "Sector 137",
    "Sector 150",
  ],
  "Greater Noida": [
    "Pari Chowk",
    "Alpha 1",
    "Beta 1",
    "Greater Noida West",
    "Techzone",
    "Gaur City",
  ],
  Moradabad: [
    "New Moradabad",
    "Ram Ganga Vihar",
    "Civil Lines",
    "Delhi Road",
    "Kanth Road",
  ],
  Meerut: [
    "Shastri Nagar",
    "Pallavpuram",
    "Modipuram",
    "Civil Lines",
    "Delhi Road",
  ],
};

export default function Navbar() {
  const { user, clearAuth } = useAuth();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lockedNotice, setLockedNotice] = useState(false);
  const [citiesOpen, setCitiesOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const citiesMenuRef = useRef(null);

  // Scrolled search bar states matching hero widget
  const [activeTab, setActiveTab] = useState("Cities");
  const [propertyType, setPropertyType] = useState("");
  const [location, setLocation] = useState("");
  const [showLocations, setShowLocations] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const dropdownRef = useRef(null);

  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Location suggestions logic
  const getLocationSuggestions = () => {
    if (!location.trim()) return [];
    const searchValue = location.toLowerCase().trim();
    const results = [];

    Object.keys(locationsData).forEach((city) => {
      if (city.toLowerCase().includes(searchValue)) {
        results.push({ name: city, type: "City" });
      }
      locationsData[city].forEach((area) => {
        if (area.toLowerCase().includes(searchValue)) {
          results.push({ name: area, type: "Area", city });
        }
      });
    });

    return results.slice(0, 8);
  };

  const suggestions = getLocationSuggestions();

  // Close suggestions and Cities dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowLocations(false);
      }
      if (citiesMenuRef.current && !citiesMenuRef.current.contains(e.target)) {
        setCitiesOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setCitiesOpen(false);
        setShowLocations(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Voice Search Handler
  const handleVoiceSearch = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Voice search is not supported in your browser.");
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setLocation(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  // Tab click handler
  const handleTabClick = (tab) => {
    setActiveTab(tab.key);
    if (tab.key === "Cities") {
      setPropertyType("");
    } else if (tab.key === "Apartments") {
      setPropertyType("FLAT");
    } else if (tab.key === "Villas") {
      setPropertyType("HOUSE");
    } else if (tab.key === "Plots") {
      setPropertyType("PLOT");
    } else if (tab.key === "Commercial") {
      setPropertyType("COMMERCIAL");
    }
  };

  // Scrolled Search Submission
  const handleScrolledSearch = (e) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();

    if (location.trim()) {
      params.set("search", location.trim());
    }

    if (propertyType) {
      params.set("propertyType", propertyType);
    }

    if (activeTab === "Rental") {
      params.set("purpose", "RENT");
    } else if (activeTab === "Commercial") {
      params.set("category", "COMMERCIAL");
    } else if (activeTab === "Luxury") {
      params.set("category", "LUXURY");
    } else if (activeTab === "Branded") {
      params.set("category", "BRANDED");
    } else if (activeTab === "Villas") {
      params.set("propertyType", "HOUSE");
    } else if (activeTab === "Plots") {
      params.set("propertyType", "PLOT");
    } else if (activeTab === "Apartments") {
      params.set("propertyType", "FLAT");
    }

    router.push(`/properties?${params.toString()}`);
  };

  // Scrolled Open Map Handler
  const handleOpenMap = () => {
    const params = new URLSearchParams();
    if (location.trim()) params.set("search", location.trim());
    params.set("view", "map");
    router.push(`/properties?${params.toString()}`);
  };

  function submitListingSearch(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    const search = String(form.get("search") || "").trim();
    const selectedType = String(form.get("propertyType") || "");
    const propType = { Apartments: "FLAT", Villas: "HOUSE", Commercial: "COMMERCIAL" }[selectedType] || selectedType;
    const budget = String(form.get("budget") || "");
    if (search) params.set("search", search);
    if (propType) params.set("propertyType", propType);
    if (budget.startsWith("Below")) {
      params.set("maxPrice", "5000000");
    } else if (budget.startsWith("Above")) {
      params.set("minPrice", "50000000");
    } else if (budget.includes("50L -")) {
      params.set("minPrice", "5000000");
      params.set("maxPrice", "10000000");
    } else if (budget.includes("1 Cr -")) {
      params.set("minPrice", "10000000");
      params.set("maxPrice", "50000000");
    } else if (budget) {
      const [minPrice, maxPrice] = budget.split("-");
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
    }
    setMobileMenu(false);
    router.push(`/listings${params.size ? `?${params.toString()}` : ""}`);
  }

  useEffect(() => {
    if (pathname !== "/") return;

    const handleScroll = () => {
      setScrolled(window.scrollY > 350);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const isHeaderCompact = pathname === "/" && scrolled;

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      if (typeof window !== "undefined") {
        window.__ydlLoggingOut = true;
      }
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      }).catch(() => {});

      clearAuth();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("yourdreamland-auth-changed", { detail: { loggedOut: true } }));
        window.location.replace("/");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }

  const isVerified = user && (user.verificationStatus === "ACTIVE" || ["AREA_ADMIN", "SUPER_ADMIN"].includes(user.role));

  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* =====================================================
          STICKY NAVBAR - PREMIUM DESIGN
      ====================================================== */}

      <header className="sticky top-0 z-50 w-full border-b border-[#fecdd3] bg-gradient-to-b from-[#fff1f2] to-white shadow-sm transition-all">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">

          {/* ================= HEADER BAR ================= */}
          <div
            className={`flex items-center justify-between gap-8 transition-all duration-300 ${isHeaderCompact ? "h-14 sm:h-16" : "h-20"
              }`}
          >

            {/* Logo */}
            <Link
              href="/"
              aria-label="Yourdreamland home"
              className="shrink-0"
            >
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#e11d48] via-[#c41920] to-[#8e1016] text-white shadow-md shadow-[#c41920]/25 ring-1 ring-white/20">
                  <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
                    <path d="M5 14 L16 5 L27 14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M8 13.5 V25 H24 V13.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M13 25 V18 Q16 15 19 18 V25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="16" cy="4.2" r="1.4" fill="#fde047" />
                  </svg>
                </div>

                <div>
                  <h1 className="text-lg font-black tracking-tight leading-none text-[#180e0f]">
                    YOUR<span className="text-[#c41920]">DREAMLAND</span>
                  </h1>

                  <p className="mt-1 text-[8.5px] font-bold leading-none tracking-[0.2em] text-[#8e1016]">
                    REAL ESTATE
                  </p>
                </div>
              </div>
            </Link>

            {/* Category Tabs - Hidden on Mobile */}
            <div className="hidden items-center gap-6 lg:flex">

              {/* Cities */}
              <div
                ref={citiesMenuRef}
                className="relative"
                onMouseEnter={() => setCitiesOpen(true)}
                onMouseLeave={() => setCitiesOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={citiesOpen}
                  aria-haspopup="menu"
                  onClick={() => setCitiesOpen((prev) => !prev)}
                  className="flex items-center gap-1 py-2 text-xs font-semibold text-[#180e0f] transition hover:text-[#c41920]"
                >
                  Cities
                  <ChevronDown size={13} className={`transition-transform duration-150 ${citiesOpen ? "rotate-180" : ""}`} />
                </button>

                {/* pt-1.5 acts as an unbroken hover bridge between trigger and menu */}
                <div
                  className={`absolute left-0 top-full z-50 w-44 pt-1.5 transition-all duration-150 ${
                    citiesOpen
                      ? "pointer-events-auto visible opacity-100 translate-y-0"
                      : "pointer-events-none invisible opacity-0 -translate-y-1"
                  }`}
                >
                  <div className="rounded-lg border border-[#fecdd3] bg-white p-1.5 shadow-lg">
                    {[
                      ["Moradabad", "/listings?city=Moradabad"],
                      ["Bareilly", "/listings?city=Bareilly"],
                      ["Rampur", "/listings?city=Rampur"],
                    ].map(([city, href]) => (
                      <Link
                        key={city}
                        href={href}
                        onClick={() => setCitiesOpen(false)}
                        className="block rounded-md px-3 py-2 text-xs font-semibold text-[#180e0f] hover:bg-[#fff1f2] hover:text-[#c41920]"
                      >
                        {city}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Categories */}
              {[
                ["Apartments", "/categories/apartment"],
                ["Branded", "/categories/branded"],
                ["Luxury", "/categories/luxury"],
                ["Commercial", "/categories/commercial"],
                ["Rental", "/categories/rental"],
                ["Villas", "/categories/villas"],
              ].map(([category, href]) => (
                <Link
                  href={href}
                  key={category}
                  className="whitespace-nowrap text-xs font-semibold text-[#180e0f] transition hover:text-[#c41920]"
                >
                  {category}
                </Link>
              ))}
            </div>

            {/* =================================================
                DESKTOP RIGHT SECTION
            ================================================= */}
            <div className="ml-auto hidden items-center gap-3 lg:flex">
              {/* LOGGED IN */}
              {user ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center gap-1.5 rounded-lg bg-[#8e1016] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#c41920]"
                  >
                    <User size={14} />
                    Profile
                  </Link>
                </>
              ) : user === null ? (
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 rounded-lg bg-[#c41920] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#8e1016]"
                >
                  <User size={14} />
                  Log in
                </Link>
              ) : null}

              {/* POST PROPERTY */}
              {user && (
                isVerified ? (
                  <Link
                    href="/post-property"
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#c41920] to-[#d9252c] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#c41920]/20 transition hover:from-[#8e1016] hover:to-[#c41920]"
                  >
                    <Plus size={14} />
                    Post Property
                    <span className="ml-1 rounded bg-[#8e1016] px-1.5 py-0.5 text-[8px]">
                      FREE
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLockedNotice(true)}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-50 border border-amber-300 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-sm transition hover:bg-amber-100"
                    title="Account not verified by admin"
                  >
                    <Lock size={13} className="text-amber-700" />
                    Post Property
                    <span className="ml-1 rounded bg-amber-200/90 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-900">
                      LOCKED
                    </span>
                  </button>
                )
              )}

              {/* CONTACT NUMBER */}
              <a
                href="tel:+917417499974"
                className="flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium text-[#180e0f] transition hover:text-[#c41920]"
                aria-label="Call Yourdreamland Real Estate"
              >
                <Phone size={16} className="text-[#c41920]" />
                <span>+91 74174 99974</span>
              </a>

              {user && (
                <button
                  type="button"
                  onClick={logout}
                  disabled={loggingOut}
                  className="px-2.5 text-xs font-medium text-[#180e0f] hover:text-[#c41920] disabled:opacity-50 cursor-pointer"
                >
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="grid h-10 w-10 place-items-center rounded-lg bg-[#fff1f2] text-[#c41920] lg:hidden"
              aria-label="Menu"
            >
              {mobileMenu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {/* =====================================================
              SCROLLED SEARCH BAR & OPTIONS TABS REMOVED AS REQUESTED
          ====================================================== */}


        </div>

        {/* =====================================================
            MOBILE MENU
        ====================================================== */}

        {mobileMenu && (
          <div className="border-t border-[#fecdd3] bg-white shadow-xl lg:hidden">

            <div className="space-y-3 px-4 py-4">

              {/* Mobile Search */}
              <form key={`mobile-search-${searchParams.toString()}`} onSubmit={submitListingSearch} className="site-search space-y-2 rounded-xl bg-[#8e1016] p-2 shadow-sm shadow-[#200406]/20">

                <div className="flex items-center gap-2 rounded-lg border border-[#fecdd3] bg-white px-3 py-2">
                  <MapPin
                    className="shrink-0 text-[#c41920]"
                    size={18}
                  />

                  <input
                    name="search"
                    defaultValue={searchParams.get("search") || ""}
                    placeholder="Search City, Locality..."
                    className="flex-1 bg-transparent text-xs font-semibold text-[#180e0f] outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <select name="propertyType" className="flex-1 rounded-lg border border-[#fecdd3] bg-white px-3 py-2 text-xs font-semibold text-[#180e0f] outline-none">
                    <option>All Types</option>
                    <option>Apartments</option>
                    <option>Villas</option>
                    <option>Commercial</option>
                  </select>

                  <select name="budget" className="flex-1 rounded-lg border border-[#fecdd3] bg-white px-3 py-2 text-xs font-semibold text-[#180e0f] outline-none">
                    <option>Any Budget</option>
                    <option>Below ₹50L</option>
                    <option>₹50L+</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#c41920] to-[#d9252c] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Search size={16} />
                  Search
                </button>
              </form>

              {/* Mobile Categories */}
              <div className="flex flex-wrap gap-2 pt-2">

                <details className="relative">
                  <summary className="cursor-pointer list-none rounded-lg bg-[#fff1f2] px-3 py-1.5 text-[10px] font-semibold text-[#c41920] hover:bg-[#ffe4e6]">
                    Cities ▾
                  </summary>

                  <div className="absolute left-0 z-50 mt-1 w-36 rounded-lg border border-[#fecdd3] bg-white p-1 shadow-lg">
                    {[
                      ["Moradabad", "/listings?city=Moradabad"],
                      ["Bareilly", "/listings?city=Bareilly"],
                      ["Rampur", "/listings?city=Rampur"],
                    ].map(([city, href]) => (
                      <Link
                        key={city}
                        href={href}
                        onClick={() => setMobileMenu(false)}
                        className="block rounded px-2 py-1.5 text-[10px] font-semibold text-[#180e0f] hover:bg-[#fff1f2]"
                      >
                        {city}
                      </Link>
                    ))}
                  </div>
                </details>

                {[
                  ["Apartments", "/categories/apartment"],
                  ["Branded", "/categories/branded"],
                  ["Luxury", "/categories/luxury"],
                  ["Commercial", "/categories/commercial"],
                  ["Rental", "/categories/rental"],
                  ["Villas", "/categories/villas"],
                ].map(([cat, href]) => (
                  <Link
                    href={href}
                    key={cat}
                    onClick={() => setMobileMenu(false)}
                    className="rounded-lg bg-[#fff1f2] px-3 py-1.5 text-[10px] font-semibold text-[#c41920] hover:bg-[#ffe4e6]"
                  >
                    {cat}
                  </Link>
                ))}
              </div>

              {/* Mobile Links */}
              <div className="space-y-1.5 border-t border-[#fecdd3] pt-3">

                <Link
                  href="/listings"
                  className="block px-4 py-2 text-xs font-semibold text-[#180e0f] hover:text-[#c41920]"
                  onClick={() => setMobileMenu(false)}
                >
                  All Projects
                </Link>

                {/* Logged In Mobile */}
                {user ? (
                  <>
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 rounded-lg bg-[#8e1016] px-4 py-2 text-xs font-semibold text-white"
                      onClick={() => setMobileMenu(false)}
                    >
                      <User size={14} />
                      Profile
                    </Link>
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center gap-2 rounded-lg bg-[#c41920] px-4 py-2 text-xs font-semibold text-white"
                    onClick={() => setMobileMenu(false)}
                  >
                    <User size={14} />
                    Log in
                  </Link>
                )}

                {user && (
                  isVerified ? (
                    <Link
                      href="/post-property"
                      className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#c41920] to-[#d9252c] px-4 py-2 text-xs font-semibold text-white"
                      onClick={() => setMobileMenu(false)}
                    >
                      <Plus size={14} />
                      Post Property FREE
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenu(false);
                        setLockedNotice(true);
                      }}
                      className="flex items-center justify-between rounded-lg bg-amber-50 border border-amber-300 px-4 py-2 text-xs font-semibold text-amber-900"
                    >
                      <span className="flex items-center gap-2">
                        <Lock size={14} className="text-amber-700" />
                        Post Property
                      </span>
                      <span className="rounded bg-amber-200/90 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-900">
                        LOCKED
                      </span>
                    </button>
                  )
                )}

                <a
                  href="tel:+917417499974"
                  className="flex items-center gap-2 rounded-lg border border-[#fecdd3] bg-[#fff1f2] px-4 py-2.5 text-xs font-semibold text-[#180e0f] transition hover:bg-[#ffe4e6]"
                >
                  <Phone size={17} className="text-[#c41920]" />
                  <span>+91 74174 99974</span>
                </a>

                {user && (
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={() => {
                      logout();
                      setMobileMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-red-600 disabled:opacity-50"
                  >
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================
          MOBILE BOTTOM NAV
      ====================================================== */}

      <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-amber-200 bg-white/95 px-2 pb-[max(.45rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_30px_rgba(0,0,0,.08)] backdrop-blur-xl lg:hidden">

        {/* Home */}
        <Link
          href="/"
          className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[10px] ${pathname === "/"
            ? "font-bold text-red-600"
            : "text-amber-900"
            }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-5 w-5"
          >
            <path d="m3 11 9-8 9 8" />
            <path d="M5 10v10h14V10M9 20v-6h6v6" />
          </svg>
          Home
        </Link>

        {/* Search */}
        <Link
          href="/listings"
          className="flex min-h-12 flex-col items-center justify-center gap-1 text-[10px] text-amber-900"
        >
          <Search size={20} />
          Search
        </Link>

        {/* Post */}
        {user && (
          isVerified ? (
            <Link
              href="/post-property"
              className="relative flex min-h-12 flex-col items-center justify-end gap-1 text-[10px] text-amber-900"
            >
              <span className="absolute -top-7 grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg">
                <Plus size={27} />
              </span>

              <span>Post</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setLockedNotice(true)}
              className="relative flex min-h-12 flex-col items-center justify-end gap-1 text-[10px] text-amber-900"
            >
              <span className="absolute -top-7 grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg">
                <Lock size={24} />
              </span>

              <span>Post (Locked)</span>
            </button>
          )
        )}

        {/* Saved */}
        <Link
          href="/dashboard#saved"
          className="flex min-h-12 flex-col items-center justify-center gap-1 text-[10px] text-amber-900"
        >
          <Heart size={20} />
          Saved
        </Link>

        {/* Profile */}
        <Link
          href={user ? "/dashboard" : "/login"}
          className="flex min-h-12 flex-col items-center justify-center gap-1 text-[10px] text-amber-900"
        >
          <User size={20} />
          Profile
        </Link>
      </nav>

      {/* Account Verification Required Modal */}
      {lockedNotice && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setLockedNotice(false)}
        >
          <div
            className="relative flex flex-col w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-7 text-center border border-gray-100 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLockedNotice(false)}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/80 mb-4">
              <Lock size={30} />
            </div>

            <h3 className="font-display text-xl font-extrabold text-gray-950">
              Account Not Verified
            </h3>

            <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs font-semibold text-amber-900 leading-relaxed">
              Your account is not verified by the admin so you cannot post any property.
            </div>

            <p className="mt-3 text-xs text-gray-500 leading-relaxed">
              Please make sure your verification documents (Aadhaar, PAN, Address Proof) are submitted. Once reviewed and approved by the admin, property posting will be unlocked.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <Link
                href="/dashboard"
                onClick={() => setLockedNotice(false)}
                className="flex-1 rounded-xl bg-green-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-green-800 flex items-center justify-center"
              >
                Go to Dashboard
              </Link>
              <button
                type="button"
                onClick={() => setLockedNotice(false)}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-100 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
