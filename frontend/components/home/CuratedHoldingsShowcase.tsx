"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Eye, ArrowRight, ArrowUpRight, Scale } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { CURRENCIES } from "@/lib/currency";
import { LuxuryImage } from "@/components/LuxuryImage";
import {
  ApertureReveal,
  HairlineRule,
  MagneticButton,
  Parallax,
  Reveal,
  SplitLines,
} from "@/components/motion";

export function CuratedHoldingsShowcase() {
  const { assets, formatRange, currency, openSpecimenModal, openInquiryModal } = useDarbaar();

  // Take the primary curated specimens
  const specimens = assets.slice(0, 6);

  return (
    <section id="curated-specimens" className="py-20 sm:py-32 lg:py-36 bg-white border-b border-[#E5E5EA] overflow-x-hidden">
      <div className="darbaar-container space-y-12 sm:space-y-14">
        {/* Section Header */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
            <div className="space-y-2 min-w-0">
              <SplitLines
                as="h2"
                lines={[{ text: "Curated Masterpieces & Rare Holdings" }]}
                className="text-[clamp(1.85rem,3.6vw,3.15rem)] font-serif text-[#111111] font-normal leading-tight"
              />
              <Reveal direction="up" delay={0.1} duration={0.9}>
                <p className="text-xs sm:text-sm text-[#5A5A5A] font-light max-w-[65ch] leading-relaxed">
                  Every specimen is preserved under strict museum conservation guidelines, authenticated via laboratory spectrometry, and inscribed into the DARBAAR archival registry.
                </p>
              </Reveal>
            </div>

            {/* Active Valuation Currency Pill */}
            <div className="flex items-center space-x-2 bg-[#F7F5F0] border border-[#E5E5EA] px-3.5 py-2 rounded-xs flex-shrink-0 self-start md:self-auto">
              <span className="text-sm">{CURRENCIES[currency]?.flag}</span>
              <div className="text-left">
                <span className="text-[10px] uppercase tracking-wider text-[#686868] block">Live Currency</span>
                <span className="text-xs font-semibold text-[#111111]">
                  {currency} ({CURRENCIES[currency]?.symbol})
                </span>
              </div>
            </div>
          </div>
          <HairlineRule className="w-full h-[1px] bg-[#E5E5EA]" />
        </div>

        {/* Specimen Cards Grid or Authentic Empty State */}
        {specimens.length === 0 ? (
          <div className="border border-[#E5E5EA] bg-[#F7F5F0] p-6 sm:p-14 text-center max-w-3xl mx-auto space-y-6">
            <div className="w-14 h-14 rounded-full bg-[#263A31]/10 text-[#263A31] mx-auto flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-[#A68A55]" />
            </div>
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#A68A55] font-semibold">
                Curatorial Vault Notice
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif text-[#111111]">
                Vault Holdings in Curatorial Assembly
              </h3>
              <p className="text-xs sm:text-sm text-[#686868] font-light max-w-xl mx-auto leading-relaxed">
                DARBAAR adheres strictly to museum conservation, spectrometry testing, and physical provenance documentation. Public holdings are currently undergoing physical cataloguing.
                Private collectors and institutions may initiate a bespoke off-market acquisition mandate or submit heirlooms for curatorial valuation.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => openInquiryModal()}
                  className="min-h-[44px] inline-flex items-center justify-center space-x-2 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] px-6 py-3 transition-colors"
                >
                  <span className="darbaar-text-roll" data-roll="Initiate Private Mandate">
                    <span>Initiate Private Mandate</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C4AC79]" />
                </button>
              </MagneticButton>
              <Link
                href="/sell"
                className="min-h-[44px] inline-flex items-center justify-center space-x-2 text-xs uppercase tracking-[0.2em] font-medium text-[#263A31] bg-white border border-[#263A31] hover:bg-[#F7F5F0] px-6 py-3 transition-colors"
              >
                <span className="darbaar-text-roll" data-roll="Consign an Heirloom">
                  <span>Consign an Heirloom</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:items-start">
            {specimens.map((asset, sIdx) => (
              <Parallax
                key={asset.id}
                fromYPercent={sIdx % 3 === 1 ? -5 : 5}
                toYPercent={sIdx % 3 === 1 ? 5 : -5}
                scrub={1.2}
                className={sIdx % 3 === 1 ? "lg:mt-8" : ""}
              >
                <div className="min-w-0 bg-[#F7F5F0] border border-[#E5E5EA] overflow-hidden flex flex-col justify-between group hover:border-[#A68A55] transition-all duration-300 shadow-xs">
                  {/* Image Frame (Aperture Reveal + Collector Loupe Target) */}
                  <ApertureReveal delay={(sIdx % 3) * 0.1}>
                    <div
                      data-cursor="inspect"
                      className="relative h-56 sm:h-72 w-full bg-[#1B2A23] overflow-hidden"
                    >
                  <LuxuryImage
                    src={asset.image}
                    alt={asset.title}
                    fallbackTitle={asset.title}
                    categoryLabel={asset.categoryLabel}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute top-3 left-3 max-w-[46%] truncate bg-black/75 backdrop-blur-xs text-white text-[9px] uppercase tracking-widest px-2 py-1 z-10">
                    {asset.categoryLabel}
                  </div>
                  <div className="absolute top-3 right-3 max-w-[46%] truncate bg-white/90 backdrop-blur-xs text-[#263A31] text-[9px] uppercase tracking-wider px-2 py-0.5 font-mono font-medium border border-[#E5E5EA] z-10">
                    {asset.referenceNumber}
                  </div>
                </div>
                </ApertureReveal>

                {/* Card Body */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-[#A68A55] font-semibold">
                      {asset.makerOrArtist} • {asset.year}
                    </span>
                    <h3 className="text-lg font-serif text-[#111111] leading-snug line-clamp-2">
                      <Link href={`/asset/${asset.slug || asset.id}`} className="hover:text-[#A68A55] transition-colors">
                        {asset.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#686868] font-light line-clamp-2 leading-relaxed">
                      {asset.summary}
                    </p>
                  </div>

                  {/* Valuation Display with Live Converted Currency */}
                  <div className="pt-4 border-t border-[#E5E5EA] space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider text-[#686868]">
                        Indicative Valuation ({currency}):
                      </span>
                      <span className="text-sm font-serif font-bold text-[#263A31]">
                        {formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)}
                      </span>
                    </div>

                    {/* Dual Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openSpecimenModal(asset)}
                        className="w-full text-center py-2 text-[10px] uppercase tracking-[0.16em] font-medium text-[#111111] bg-white hover:bg-[#EAE5DC] border border-[#E5E5EA] transition-colors"
                      >
                        Dossier
                      </button>
                      <button
                        type="button"
                        onClick={() => openInquiryModal(asset)}
                        className="w-full min-h-[44px] text-center py-2 text-[10px] uppercase tracking-[0.16em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                      >
                        <span className="darbaar-text-roll" data-roll="Inquire">
                          <span>Inquire</span>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
                </div>
              </Parallax>
            ))}
          </div>
        )}

        {/* Bottom CTA to View Full Marketplace / Collection */}
        <div className="text-center pt-4">
          <MagneticButton className="w-full sm:w-auto inline-block">
            <Link
              href="/marketplace"
              className="darbaar-gold-sweep w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center space-x-2 px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors duration-500 shadow-sm"
            >
              <span className="darbaar-text-roll" data-roll="See what's coming">
                <span>See what&apos;s coming</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C4AC79] flex-shrink-0" />
            </Link>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
