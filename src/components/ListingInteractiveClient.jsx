"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  BadgeCheck,
  Car,
  CheckCircle2,
  Edit3,
  LayoutDashboard,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import PropertyActions from "@/components/PropertyActions";
import StatusBadge from "@/components/StatusBadge";
import YourdreamlandPropertySidebarCards from "@/components/YourdreamlandPropertySidebarCards";
import { formatPrice } from "@/lib/formatters";

const HomeLoanEstimator = dynamic(() => import("@/components/HomeLoanEstimator"), {
  ssr: false,
});

export function ListingSidebarInteractive({
  listing,
  priceNum,
  adminPhone,
  formattedWhatsappMessage,
  initialIsOwner = false,
}) {
  const { user } = useAuth();
  const isLoggedIn = Boolean(user);
  const isOwner =
    initialIsOwner ||
    Boolean(user?.id && listing.ownerId && user.id === listing.ownerId);

  return (
    <aside className="space-y-6">
      {/* 1. Main Action / Contact Card */}
      <div className="rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-7 shadow-xl shadow-gray-200/50">
        {isOwner ? (
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff1f2] text-[#c41920]">
                <Edit3 className="h-4 w-4" />
              </span>
              <p className="text-xs font-bold uppercase tracking-wider text-[#c41920]">
                Owner Workspace
              </p>
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold text-[#180e0f]">
              Manage Your Listing
            </h2>

            <div className="mt-5 rounded-2xl bg-gray-50 p-4 border border-gray-100">
              <p className="text-xs uppercase tracking-wider text-gray-600 font-semibold">
                Listing Status
              </p>
              <div className="mt-2">
                <StatusBadge status={listing.status} />
              </div>
              {listing.rejectionReason && (
                <p className="mt-2 text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-100">
                  <strong>Reason:</strong> {listing.rejectionReason}
                </p>
              )}
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                href={`/listings/${listing.id}/edit`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c41920] py-3.5 text-center text-sm font-bold text-white transition hover:bg-[#a51319] shadow-sm"
              >
                <Edit3 className="h-4 w-4" />
                Edit Property Details
              </Link>
              <Link
                href="/dashboard"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-3.5 text-center text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
              >
                <LayoutDashboard className="h-4 w-4 text-gray-700 font-medium" />
                View Dashboard & Inquiries
              </Link>
            </div>

            <p className="mt-4 text-center text-xs text-gray-600 font-semibold leading-normal">
              Keep property specifications updated for higher buyer interest.
            </p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#fff1f2] px-3 py-1 text-[11px] font-bold text-[#c41920] uppercase tracking-wider">
                Direct Contact
              </span>
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <BadgeCheck className="h-4 w-4" />
                Verified
              </span>
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold text-[#180e0f]">
              Contact {listing.owner?.role === "BROKER" ? "Property Advisor" : "Owner"}
            </h2>

            {/* Owner/Broker Profile Box */}
            <div className="mt-5 flex items-center gap-3.5 rounded-2xl bg-gray-50 p-4 border border-gray-100">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8e1016] to-[#c41920] font-bold text-white shadow-sm text-base">
                {listing.owner?.name ? listing.owner.name.charAt(0).toUpperCase() : "B"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm text-[#180e0f] truncate">
                  {listing.owner?.name || "Yourdreamland Certified Advisor"}
                </p>
                <p className="text-xs text-gray-700 font-medium truncate">
                  {listing.owner?.brokerAgency ||
                    (listing.owner?.role === "BROKER"
                      ? "Certified Real Estate Broker"
                      : "Property Owner")}
                </p>
              </div>
            </div>

            {/* Actions (WhatsApp, Call, Enquire Modal) */}
            <div className="mt-5">
              <PropertyActions
                listing={{
                  id: listing.id,
                  title: listing.title,
                  area: listing.area,
                  city: listing.city,
                  phone: adminPhone,
                }}
                isLoggedIn={isLoggedIn}
              />
            </div>

            {/* Trust Signals */}
            <div className="mt-6 space-y-2.5 border-t border-gray-100 pt-5 text-xs text-gray-700 font-medium">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Zero brokerage on direct seller properties</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Free site visit assistance & price advisory</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. COMPACT EMI CALCULATOR (BUYER ONLY) */}
      {user?.role === "BUYER" && listing.purpose === "SALE" && (
        <HomeLoanEstimator
          price={priceNum}
          purpose={listing.purpose}
          formattedPrice={formatPrice(listing.price, listing.purpose)}
          listingId={listing.id}
          propertyTitle={listing.title}
          propertyLocation={`${listing.area ? `${listing.area}, ` : ""}${listing.city}`}
          compact={true}
        />
      )}

      {/* 3. Schedule a Free Site Visit Card */}
      <div className="rounded-3xl border border-gray-200/80 bg-gradient-to-br from-white to-[#fff8f8] p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff1f2] text-[#c41920]">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#180e0f]">Schedule a Site Visit</h3>
            <p className="text-[11px] text-gray-600 font-semibold">
              Guided on-ground visit at your convenience
            </p>
          </div>
        </div>

        <p className="mt-3.5 text-xs leading-5 text-gray-600">
          Want to inspect <strong>{listing.title}</strong> in person? Our area manager can arrange physical site entry, document review, and builder meetings.
        </p>

        <div className="mt-4 space-y-2">
          {isLoggedIn ? (
            <>
              <a
                href={`https://wa.me/91${String(adminPhone || "").replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(formattedWhatsappMessage)}`}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-center text-xs font-bold text-white transition hover:bg-emerald-700 shadow-xs"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Book Visit via WhatsApp</span>
              </a>
              <a
                href="tel:+917417499974"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-2.5 text-center text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <Phone className="h-3.5 w-3.5 text-[#c41920]" />
                <span>Call Helpline: +91 74174 99974</span>
              </a>
            </>
          ) : (
            <>
              <Link
                href={`/login?next=/listings/${listing.id}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-center text-xs font-bold text-white transition hover:bg-emerald-700 shadow-xs"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Book Visit via WhatsApp</span>
              </Link>
              <Link
                href={`/login?next=/listings/${listing.id}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-2.5 text-center text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <Phone className="h-3.5 w-3.5 text-[#c41920]" />
                <span>Call Helpline: +91 74174 99974</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* 4. Yourdreamland Buyer Safety & Assurance Box */}
      <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
          <ShieldCheck className="h-5 w-5 text-[#c41920]" />
          <h3 className="font-bold text-sm text-[#180e0f]">
            Yourdreamland Buyer Assurance
          </h3>
        </div>

        <ul className="mt-4 space-y-3 text-xs text-gray-600">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>
              <strong>100% Genuine Listing:</strong> Verified against land registries and builder master plans.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>
              <strong>Zero Spam Policy:</strong> Your contact details are never shared with unauthorized telemarketers.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>
              <strong>Legal Support:</strong> Access to certified advocates for sale deed drafting and title searches.
            </span>
          </li>
        </ul>

        <div className="mt-5 rounded-xl bg-gray-50 p-3 text-[11px] text-gray-700 font-medium flex items-center justify-between">
          <span>Need legal help?</span>
          <Link href="/contact-us" className="font-bold text-[#c41920] hover:underline">
            Talk to Expert →
          </Link>
        </div>
      </div>

      {/* Additional Rich Yourdreamland Content: Locality Trends */}
      <YourdreamlandPropertySidebarCards
        price={priceNum}
        title={listing.title}
        city={listing.city}
        area={listing.area}
        showOnlyTrends={true}
      />
    </aside>
  );
}

export function ListingMobileActionBar({
  listingId,
  ownerId,
  adminPhone,
  initialIsOwner = false,
}) {
  const { user } = useAuth();
  const isOwner =
    initialIsOwner || Boolean(user?.id && ownerId && user.id === ownerId);

  if (isOwner) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 p-3.5 backdrop-blur-md md:hidden shadow-lg">
        <Link
          href={`/listings/${listingId}/edit`}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#c41920] py-3 text-center text-sm font-bold text-white shadow-sm"
        >
          <Edit3 className="h-4 w-4" />
          Edit Property Details
        </Link>
      </div>
    );
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2.5 border-t border-gray-200 bg-white/95 p-3 backdrop-blur-md md:hidden shadow-lg">
      {!user ? (
        <>
          <Link
            href={`/login?next=/listings/${listingId}`}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 py-3 text-center text-sm font-bold text-gray-800 transition active:bg-gray-100"
          >
            <Phone className="h-4 w-4 text-[#c41920]" />
            Call Now
          </Link>
          <Link
            href={`/login?next=/listings/${listingId}`}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-center text-sm font-bold text-white shadow-sm transition active:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Link>
        </>
      ) : (
        <>
          <a
            href={`tel:${adminPhone}`}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 py-3 text-center text-sm font-bold text-gray-800 transition active:bg-gray-100"
          >
            <Phone className="h-4 w-4 text-[#c41920]" />
            Call Now
          </a>
          <a
            href={`https://wa.me/91${String(adminPhone || "").replace(/\D/g, "").slice(-10)}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-center text-sm font-bold text-white shadow-sm transition active:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </>
      )}
    </div>
  );
}

export function OwnerHiddenSection({ ownerId, initialIsOwner = false, children }) {
  const { user } = useAuth();
  const isOwner =
    initialIsOwner || Boolean(user?.id && ownerId && user.id === ownerId);
  if (isOwner) return null;
  return children;
}
