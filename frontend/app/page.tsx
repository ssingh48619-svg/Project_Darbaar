import React from "react";
import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { FeaturedCategories } from "@/components/home/FeaturedCategories";
import { CuratedHoldingsShowcase } from "@/components/home/CuratedHoldingsShowcase";
import { CuratedAssetsGrid } from "@/components/home/CuratedAssetsGrid";
import { AdvisoryPillars } from "@/components/home/AdvisoryPillars";
import { PrivateSales } from "@/components/home/PrivateSales";
import { TrustIntegrity } from "@/components/home/TrustIntegrity";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="flex flex-col w-full">
      <Hero />
      <FeaturedCategories />
      <CuratedHoldingsShowcase />
      <CuratedAssetsGrid />
      <AdvisoryPillars />
      <PrivateSales />
      <TrustIntegrity />
    </div>
  );
}
