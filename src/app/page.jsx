import React from "react";
import Herosection from "@/components/Herosection";
import NearbyPropertiesSection from "@/components/NearbyPropertiesSection";
import RecommendedProperties from "@/components/RecommendedProperties";
import UserActivitySidebar from "@/components/UserActivitySidebar";
import TrendingProjects from "@/components/Trending-Projects-in-Gurugram";
import FestivalOffer from "@/components/FestivalOffer";
import PopularBuilders from "@/components/PopularBuilders";
import BHKLifestyle from "@/components/BHKLifestyle";
import WhyChooseYourdreamland from "@/components/WhyChooseYourdreamland";
import CustomerTestimonials from "@/components/CustomerTestimonials";
import PersonalizedPropertiesSection from "@/components/PersonalizedPropertiesSection";
import { getRecommendedListings, getRotatingSectionsData } from "@/lib/getListings";
import {
  getCachedFestivalOffer,
  getCachedBuilders,
  getCachedBhkLifestyle,
  getCachedTestimonials,
} from "@/lib/publicContent";
import { currentUser } from "@/lib/serverAuth";
import { getUserLocationRecommendations } from "@/lib/locationIntelligence";

export default async function Page() {
  let user = null;
  let recommendedListings = [];
  let listingsError = false;
  let personalizedLocationData = null;
  let rotatingData = { trending: {} };
  let initialOffer = null;
  let initialBuilders = [];
  let initialBhkOptions = [];
  let initialTestimonials = [];

  try {
    const [
      resolvedUser,
      recommended,
      rotating,
      offerData,
      buildersData,
      bhkData,
      testimonialsData,
    ] = await Promise.all([
      currentUser().catch(() => null),
      getRecommendedListings(),
      getRotatingSectionsData().catch(() => ({ trending: {} })),
      getCachedFestivalOffer().catch(() => null),
      getCachedBuilders().catch(() => []),
      getCachedBhkLifestyle().catch(() => []),
      getCachedTestimonials().catch(() => []),
    ]);

    user = resolvedUser;
    recommendedListings = recommended.listings;
    rotatingData = rotating || { trending: {} };
    initialOffer = offerData;
    initialBuilders = buildersData;
    initialBhkOptions = bhkData;
    initialTestimonials = testimonialsData;

    if (user && (user.preferredLocation || user.preferredCity)) {
      personalizedLocationData = await getUserLocationRecommendations(
        user.preferredLocation || user.preferredCity,
        { limit: 12 },
      ).catch(() => null);
    }
  } catch (error) {
    listingsError = true;
    console.error("Homepage listings failed to load:", error);
  }

  return (
    <main className="w-full max-w-full">
      {/* 1. Hero Section (Banner) */}
      <Herosection />

      {/* 2. Main Page Body Container: Left side scrolls all sections, Right side is STICKY from banner till footer */}
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">

          {/* LEFT COLUMN: All Homepage Sections that scroll smoothly together */}
          <div className="min-w-0 space-y-6 lg:space-y-8 lg:col-span-8 xl:col-span-9">
            {personalizedLocationData && (
              <PersonalizedPropertiesSection
                userLocationData={personalizedLocationData}
                user={user}
              />
            )}

            {/* On-Demand Nearby / Detected Location Properties */}
            <NearbyPropertiesSection />

            {/* Recommended Properties (Now positioned right below Detected Location section) */}
            <RecommendedProperties listings={recommendedListings} error={listingsError} />

            <FestivalOffer initialOffer={initialOffer} />
            <TrendingProjects groupedData={rotatingData.trending} />
            <PopularBuilders initialBuilders={initialBuilders} />
            <BHKLifestyle initialBhkOptions={initialBhkOptions} />
            <WhyChooseYourdreamland />
            <CustomerTestimonials initialTestimonials={initialTestimonials} />
          </div>

          {/* RIGHT COLUMN: Sticky User Activity & Post Property Sidebar */}
          {/* Remains pinned on screen as user scrolls down all sections until reaching the footer */}
          <div className="hidden lg:block lg:col-span-4 xl:col-span-3 self-stretch">
            <div className="sticky top-24 z-30">
              <UserActivitySidebar />
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
