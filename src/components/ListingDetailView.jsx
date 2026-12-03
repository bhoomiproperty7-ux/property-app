import { Suspense } from "react";
import Link from "next/link";
import {
  Award,
  BadgeCheck,
  Bath,
  Bed,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Compass,
  FileText,
  GraduationCap,
  HeartPulse,
  Home,
  MapPin,
  Maximize2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Train,
} from "lucide-react";
import { ADMIN_CONTACT } from "@/lib/adminContact";
import { formatPrice } from "@/lib/formatters";
import PropertyGallery from "@/components/PropertyGallery";
import EstimatedUnitRateSelector from "@/components/EstimatedUnitRateSelector";
import PropertySpecifications from "@/components/PropertySpecifications";
import YourdreamlandPropertySidebarCards from "@/components/YourdreamlandPropertySidebarCards";
import RequestVisitButton from "@/components/RequestVisitButton";
import StatusBadge from "@/components/StatusBadge";
import {
  ListingMobileActionBar,
  ListingSidebarInteractive,
} from "@/components/ListingInteractiveClient";
import RecommendedListingsSection, {
  RecommendedListingsSkeleton,
} from "@/components/RecommendedListingsSection";

export function buildListingStructuredData(listing, baseUrl = "https://yourdreamland.in") {
  const imageUrls = (listing.photos || []).map((p) => p.url).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: listing.title,
    description:
      listing.description ||
      `${listing.title} in ${listing.area}, ${listing.city} listed on Yourdreamland Real Estate.`,
    url: `${baseUrl}/listings/${listing.id}`,
    datePosted: listing.createdAt ? new Date(listing.createdAt).toISOString() : undefined,
    image: imageUrls.length ? imageUrls : undefined,
    offers: {
      "@type": "Offer",
      price: Number(listing.price) || undefined,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: listing.area,
      addressRegion: listing.city,
      addressCountry: "IN",
    },
  };
  return JSON.stringify(jsonLd).replace(/</g, "\\u003c");
}

function StatusTimeline({ status, rejectionReason }) {
  const steps =
    status === "DRAFT"
      ? ["Draft"]
      : status === "REJECTED"
      ? ["Submitted", "Pending", "Under Review", "Rejected"]
      : status === "INACTIVE"
      ? ["Submitted", "Pending", "Under Review", "Approved", "Active", "Inactive"]
      : ["Submitted", "Pending", "Under Review", "Approved", "Active"];
  const statusIndex =
    { DRAFT: 0, PENDING: 1, UNDER_REVIEW: 2, APPROVED: 3, ACTIVE: 4, REJECTED: 3, INACTIVE: 5 }[status] ?? 0;
  return (
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl">Listing status</h2>
        <StatusBadge status={status} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-2 text-xs font-semibold ${
                index === statusIndex
                  ? "bg-ink text-white"
                  : index < statusIndex
                  ? "bg-moss/10 text-moss-deep"
                  : "bg-paper-dim text-ink-soft"
              }`}
            >
              {step}
            </span>
            {index < steps.length - 1 && <span className="text-ink-soft">↓</span>}
          </div>
        ))}
      </div>
      {status === "REJECTED" && rejectionReason && (
        <p className="mt-4 text-sm text-red-700">Reason for rejection: {rejectionReason}</p>
      )}
    </section>
  );
}

export default function ListingDetailView({
  listing,
  initialIsOwner = false,
  isPrivatePreview = false,
}) {
  const phone = ADMIN_CONTACT.phone;
  const unitPrice = listing.sizeValue ? Number(listing.price) / listing.sizeValue : null;
  const priceNum = Number(listing.price) || 0;
  const isPublicListing = ["APPROVED", "ACTIVE"].includes(listing.status);

  const highlights = [
    {
      label: "Property Type",
      value: listing.propertyType?.replaceAll("_", " "),
      icon: Building2,
    },
    {
      label: "Super Area",
      value: listing.sizeValue
        ? `${listing.sizeValue} ${listing.sizeUnit || "sq ft"}`
        : "On Request",
      icon: Maximize2,
    },
    ...(listing.bedrooms
      ? [{ label: "Bedrooms", value: `${listing.bedrooms} BHK`, icon: Bed }]
      : []),
    ...(listing.bathrooms
      ? [{ label: "Bathrooms", value: `${listing.bathrooms} Bath${listing.bathrooms > 1 ? "s" : ""}`, icon: Bath }]
      : []),
    {
      label: "Facing",
      value: listing.facing || "East / Standard",
      icon: Compass,
    },
    {
      label: listing.propertyType === "PLOT" ? "Front Road" : "Possession Status",
      value:
        listing.propertyType === "PLOT"
          ? listing.roadWidthFt
            ? `${listing.roadWidthFt} ft wide`
            : "Available"
          : listing.possession?.replaceAll("_", " ") || "Ready to Move",
      icon: Calendar,
    },
  ];

  const formattedWhatsappMessage = `Hi, I am interested in ${listing.title} (${listing.area}, ${listing.city}). Please schedule a site visit.`;

  return (
    <main className="min-h-screen flex-1 bg-[#f8f9fa] pb-28 md:pb-20 text-[#180e0f]">
      {isPublicListing && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: buildListingStructuredData(listing) }}
        />
      )}

      {/* ── TOP BREADCRUMB & CONTEXT BAR ── */}
      <section className="border-b border-gray-200/70 bg-white shadow-2xs">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-700 font-medium">
            <Link href="/" className="hover:text-[#c41920] transition flex items-center gap-1">
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="h-3 w-3 text-gray-600 font-semibold" />
            <Link href={`/properties?city=${encodeURIComponent(listing.city)}`} className="hover:text-[#c41920] transition">
              {listing.city}
            </Link>
            <ChevronRight className="h-3 w-3 text-gray-600 font-semibold" />
            <span className="text-gray-800 font-medium truncate max-w-[200px] sm:max-w-xs">
              {listing.area}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            {isPrivatePreview && !isPublicListing && (
              <span className="rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-[11px] font-bold text-amber-900 uppercase tracking-wider">
                Private Preview · {listing.status.replaceAll("_", " ")}
              </span>
            )}
            <span className="rounded-full bg-[#fff1f2] border border-[#fecdd3] px-3 py-1 text-[11px] font-bold text-[#c41920] uppercase tracking-wider">
              For {listing.purpose === "RENT" ? "Rent" : "Sale"}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ── PHOTO GALLERY ── */}
        <div className="mb-8">
          <PropertyGallery
            photos={(listing.photos || []).map((photo) => ({ id: photo.id, url: photo.url }))}
            title={listing.title}
          />
        </div>

        {/* ── MAIN CONTENT GRID ── */}
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          {/* LEFT COLUMN: Property Overview & Specs */}
          <section className="space-y-8 min-w-0">
            {/* Enhanced Premium Header Card */}
            <div className="relative overflow-hidden rounded-3xl border border-gray-200/90 bg-white p-6 sm:p-8 shadow-sm transition-all hover:shadow-md">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 via-[#c41920] to-amber-500" />

              {/* Badges Bar */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-300 bg-gradient-to-r from-teal-50 to-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-teal-900 shadow-xs transition hover:scale-105">
                  <ShieldCheck className="h-4 w-4 text-teal-600 stroke-[2.5]" />
                  <span>✓ MDA Approved</span>
                </span>
                {isPublicListing && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-900 shadow-xs">
                    <BadgeCheck className="h-4 w-4 text-emerald-600 stroke-[2.5]" />
                    <span>Verified Listing</span>
                  </span>
                )}
                <span className="rounded-full bg-slate-100 border border-slate-200/80 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs">
                  {listing.postedBy === "BROKER" ? "Listed by Verified Agent" : "Direct from Owner"}
                </span>
                {listing.reraNumber && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 px-3.5 py-1.5 text-xs font-extrabold text-amber-900 shadow-xs">
                    <Award className="h-3.5 w-3.5 text-amber-600 stroke-[2.5]" />
                    <span>RERA: {listing.reraNumber}</span>
                  </span>
                )}
              </div>

              {/* Title & Location */}
              <div className="mt-5">
                <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-[#180e0f] leading-snug">
                  {listing.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1.5 font-medium text-gray-800 bg-gray-50 border border-gray-200/80 rounded-xl px-3 py-1">
                    <MapPin className="h-4 w-4 shrink-0 text-[#c41920]" />
                    <span>{listing.area}, {listing.city}</span>
                  </div>
                  {listing.nearbyLandmark && (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-red-50/70 border border-red-100 px-3 py-1 text-xs font-semibold text-[#c41920]">
                      📍 Near {listing.nearbyLandmark}
                    </span>
                  )}
                </div>
              </div>

              {/* Price & Unit Calculator Banner */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-gradient-to-br from-[#fcfbf9] to-[#f7f4ed] p-5 border border-amber-200/60 shadow-inner">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-700">
                      Expected Price
                    </span>
                    <span className="rounded-md bg-[#8e1016]/10 px-2 py-0.5 text-[10px] font-extrabold text-[#8e1016]">
                      {listing.negotiable ? "Negotiable" : "Fixed Quoted"}
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-3">
                    <span className="font-display text-3xl sm:text-4xl font-black text-[#8e1016] tracking-tight">
                      {formatPrice(listing.price, listing.purpose)}
                    </span>
                  </div>
                </div>

                {unitPrice && (
                  <div className="shrink-0">
                    <EstimatedUnitRateSelector
                      price={Number(listing.price)}
                      sizeValue={listing.sizeValue}
                      sizeUnit={listing.sizeUnit || "sqft"}
                    />
                  </div>
                )}
              </div>
            </div>

            {isPrivatePreview && !isPublicListing && (
              <StatusTimeline status={listing.status} rejectionReason={listing.rejectionReason} />
            )}

            {/* ── KEY HIGHLIGHTS CARDS ── */}
            <div className="rounded-3xl border border-gray-200/90 bg-white p-6 sm:p-7 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
                <h2 className="text-base font-extrabold text-[#180e0f] flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100/80 text-[#c41920]">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <span>Key Property Highlights</span>
                </h2>
                <span className="text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200/60 rounded-full px-2.5 py-0.5">
                  Verified Specs
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                {highlights.map((h) => {
                  const Icon = h.icon;
                  return (
                    <div
                      key={h.label}
                      className="group flex items-center gap-3.5 rounded-2xl border border-gray-200/70 bg-gradient-to-br from-white to-gray-50/70 p-4 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c41920]/40 hover:shadow-md"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#c41920] ring-4 ring-red-50/50 transition duration-300 group-hover:bg-[#c41920] group-hover:text-white group-hover:ring-red-100">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600 truncate">
                          {h.label}
                        </p>
                        <p className="mt-0.5 text-[15px] font-extrabold text-[#180e0f] capitalize truncate">
                          {h.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── DETAILED SPECIFICATIONS ── */}
            <PropertySpecifications listing={listing} />

            {/* ── DESCRIPTION / ABOUT ── */}
            {listing.description && (
              <div className="rounded-3xl border border-gray-200/90 bg-white p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#c41920]/10 text-[#c41920]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#180e0f]">
                    About This Property
                  </h2>
                </div>
                <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-line border-l-3 border-[#c41920] bg-gray-50/60 p-4 sm:p-5 rounded-r-2xl border-y border-r border-gray-100">
                  {listing.description}
                </div>
              </div>
            )}

            {/* ── YOURDREAMLAND TRUST & VERIFIED GUARANTEE STRIP ── */}
            <div className="rounded-3xl border border-emerald-200/90 bg-gradient-to-r from-emerald-50/80 via-teal-50/50 to-white p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                    <ShieldCheck className="h-6 w-6 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-emerald-950">
                      100% Yourdreamland Verified Listing
                    </h3>
                    <p className="text-xs text-emerald-800/80 mt-0.5">
                      Ground verification checked • Direct price guarantee • Zero unauthorized brokerage
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="rounded-full bg-emerald-600/10 text-emerald-800 font-bold px-3 py-1 text-xs border border-emerald-300">
                    Inspected &amp; Approved
                  </span>
                </div>
              </div>
            </div>

            {/* ── LOCATION & NEIGHBOURHOOD ── */}
            <div className="rounded-3xl border border-gray-200/90 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-100/80 text-[#c41920]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#180e0f]">
                    Location &amp; Neighbourhood Insights
                  </h2>
                </div>
                <span className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                  {listing.city}
                </span>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a1314] via-[#211718] to-[#120a0b] p-6 text-white shadow-md">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#c41920] text-white shadow-lg shadow-red-900/40">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {listing.area ? `${listing.area}, ` : ""}{listing.city}
                    </h3>
                    <p className="mt-1.5 text-xs text-white/80 leading-relaxed max-w-xl">
                      Strategically located with direct accessibility to arterial road corridors, commercial hubs, verified utilities, and civic infrastructure.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4 text-xs font-medium text-white/85">
                  <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 backdrop-blur-xs">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>Verified Pin Code</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 backdrop-blur-xs">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>Physical Verification Available</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 backdrop-blur-xs">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>Clear Title Deed</span>
                  </div>
                </div>
              </div>

              {/* ── NEIGHBOURHOOD CONNECTIVITY ── */}
              <div className="mt-6">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-700 mb-3 flex items-center gap-2">
                  <Compass className="h-4 w-4 text-[#c41920]" />
                  <span>Key Distance &amp; Connectivity Matrix</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl border border-gray-200/80 bg-gradient-to-br from-white to-gray-50/70 p-3.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
                      <Train className="h-4 w-4 text-blue-600" />
                      <span>Transit &amp; Metro</span>
                    </div>
                    <p className="mt-1.5 text-sm font-black text-gray-900">5 - 10 Mins</p>
                    <p className="text-[10px] text-gray-500 font-medium">Railway &amp; Bus Terminus</p>
                  </div>

                  <div className="rounded-2xl border border-gray-200/80 bg-gradient-to-br from-white to-gray-50/70 p-3.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
                      <GraduationCap className="h-4 w-4 text-purple-600" />
                      <span>Schools &amp; Colleges</span>
                    </div>
                    <p className="mt-1.5 text-sm font-black text-gray-900">1 - 2 Km</p>
                    <p className="text-[10px] text-gray-500 font-medium">Top Tier Institutions</p>
                  </div>

                  <div className="rounded-2xl border border-gray-200/80 bg-gradient-to-br from-white to-gray-50/70 p-3.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
                      <HeartPulse className="h-4 w-4 text-emerald-600" />
                      <span>Healthcare</span>
                    </div>
                    <p className="mt-1.5 text-sm font-black text-gray-900">2 - 3 Km</p>
                    <p className="text-[10px] text-gray-500 font-medium">Multi-speciality Hospital</p>
                  </div>

                  <div className="rounded-2xl border border-gray-200/80 bg-gradient-to-br from-white to-gray-50/70 p-3.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
                      <ShoppingBag className="h-4 w-4 text-amber-600" />
                      <span>Daily Needs</span>
                    </div>
                    <p className="mt-1.5 text-sm font-black text-gray-900">Walking Dist.</p>
                    <p className="text-[10px] text-gray-500 font-medium">Market, Grocery &amp; Banks</p>
                  </div>
                </div>
              </div>

              {/* ── SITE VISIT ASSISTANCE ── */}
              <div className="mt-6 rounded-2xl border border-red-200/90 bg-gradient-to-r from-red-50/90 via-[#fff8f8] to-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c41920] text-white shadow-sm">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-gray-950">
                      Want a Guided On-Ground Site Inspection?
                    </h4>
                    <p className="text-xs text-gray-700 font-medium mt-0.5">
                      Our authorized area representative will accompany you for boundary marking and physical verification.
                    </p>
                  </div>
                </div>
                <RequestVisitButton
                  phone={phone}
                  whatsappMessage={formattedWhatsappMessage}
                  listingId={listing.id}
                />
              </div>

              <div className="mt-8 border-t border-gray-100 pt-8">
                <YourdreamlandPropertySidebarCards
                  price={priceNum}
                  title={listing.title}
                  city={listing.city}
                  area={listing.area}
                  showOnlyAssurance={true}
                />
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: Auth-Aware Interactive Sidebar */}
          <ListingSidebarInteractive
            listing={listing}
            priceNum={priceNum}
            adminPhone={phone}
            formattedWhatsappMessage={formattedWhatsappMessage}
            initialIsOwner={initialIsOwner}
          />
        </div>

        {/* ── STREAMED RECOMMENDED PROPERTIES ── */}
        {!initialIsOwner && (
          <Suspense fallback={<RecommendedListingsSkeleton />}>
            <RecommendedListingsSection
              listingId={listing.id}
              city={listing.city}
              propertyType={listing.propertyType}
              purpose={listing.purpose}
              ownerId={listing.ownerId}
              initialIsOwner={initialIsOwner}
            />
          </Suspense>
        )}
      </div>

      {/* ── MOBILE STICKY BOTTOM BAR ── */}
      <ListingMobileActionBar
        listingId={listing.id}
        ownerId={listing.ownerId}
        adminPhone={phone}
        initialIsOwner={initialIsOwner}
      />
    </main>
  );
}
