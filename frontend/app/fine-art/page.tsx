"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, BookOpen, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { LuxuryImage } from "@/components/LuxuryImage";
import { CURRENCIES } from "@/lib/currency";
import {
  ApertureReveal,
  HairlineRule,
  MagneticButton,
  Parallax,
  SplitLines,
} from "@/components/motion";

export default function FineArtPage() {
  const { assets, formatRange, currency, openSpecimenModal, openInquiryModal } = useDarbaar();

  const departmentAssets = assets.filter((a) => a.category === "fine-art");

  const traditions = [
    {
      title: "Mewar & Udaipur Court Ateliers",
      period: "17th & 18th Century",
      description:
        "Monumental court scenes depicting royal Darbaar audiences, elephant processions, and festival spectacles. Characterized by deep red cinnabar borders, lapis lazuli pigments, and burnished gold leaf on multi-layered wasli paper.",
      focus: "Royal Darbaar audiences, sovereign portraiture, and court ceremonial documents.",
      standards: "Devanagari colophon translation, court treasury seals, and pigment spectrometry.",
      image: "/images/museum/mewar-court.jpg",
    },
    {
      title: "The Pahari School: Kangra & Basohli",
      period: "Circa 1690 – 1800",
      description:
        "Lyrical devotion and naturalistic landscape poetry. Originating in the Himalayan foothills under royal patronage, celebrated for delicate facial profiles, flowering creepers, and transcendental compositions.",
      focus: "Gita Govinda series, Ragamala musical modes, and Bhagavata Purana masterworks.",
      standards: "Takri epigraph analysis, organic binder testing, and colonial manifest verification.",
      image: "/images/museum/pahari-nurpur.jpg",
    },
    {
      title: "Post-War European Modernist Bronzes",
      period: "Mid-20th Century",
      description:
        "Monumental sculptural inquiries into human form, spatial tension, and existential balance. Preserving Susse Fondeur and French foundry casts with authentic dark brown and olive studio patinas.",
      focus: "Attenuated modernist figures, numbered foundry lifetime casts, and artist plinths.",
      standards: "Ultrasonic alloy thickness diagnostics, foundry ledger audit, and catalogue raisonné verification.",
      image: "/images/museum/rodin-bronze.jpg",
    },
  ];

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen">
      {/* Department Hero */}
      <section className="bg-[#263A31] text-white py-12 sm:py-20 lg:py-24 border-b border-[#1B2A23]">
        <div className="darbaar-container">
          <div className="max-w-4xl space-y-4">
            <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.25em] text-[#C4AC79] font-semibold">
              <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Curatorial Discipline • DARBAAR</span>
            </div>
            <SplitLines
              as="h1"
              triggerOnScroll={false}
              lines={[{ text: "Fine Art & Miniatures" }]}
              className="text-[clamp(1.85rem,4vw,3.15rem)] font-serif font-normal leading-tight darbaar-balance"
            />
            <p className="text-sm sm:text-base text-[#EAE5DC]/80 font-light leading-relaxed max-w-[65ch]">
              Curating authenticated Indian miniature paintings, Mughal miniature paintings, and Rajasthani miniature paintings alongside traditional Indian art and modernist masterworks. DARBAAR coordinates confidential acquisition, archival provenance tracing, and museum-grade condition reports for discerning private collectors and institutions.
            </p>
          </div>
        </div>
      </section>

      {/* Main Department Treatise */}
      <section className="py-12 sm:py-20 lg:py-24 darbaar-container space-y-14 sm:space-y-20">
        {/* Curatorial Traditions */}
        <div className="space-y-8 sm:space-y-12">
          <div className="space-y-4 pb-5 sm:pb-6">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
                Areas of Specialization
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal mt-1">
                Traditional Indian Art & Historic Court Ateliers
              </h2>
            </div>
            <HairlineRule className="w-full h-[1px] bg-[#E5E5EA]" />
          </div>

          <div className="space-y-8 sm:space-y-12">
            {traditions.map((t, idx) => (
              <div
                key={idx}
                className="bg-[#F7F5F0] border border-[#E5E5EA] p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center overflow-hidden"
              >
                <div className="lg:col-span-5 min-w-0">
                  <Parallax
                    fromYPercent={idx % 2 === 0 ? -4 : 4}
                    toYPercent={idx % 2 === 0 ? 4 : -4}
                    scrub={1.2}
                  >
                    <ApertureReveal>
                      <div
                        data-cursor="inspect"
                        className="relative h-56 sm:h-72 lg:h-84 w-full bg-[#1B2A23] overflow-hidden border border-[#E5E5EA]"
                      >
                        <LuxuryImage
                          src={t.image}
                          alt={`${t.title} - Traditional Indian Art | DARBAAR`}
                          fallbackTitle={t.title}
                          categoryLabel={t.period}
                          fill
                          sizes="(max-width: 1024px) 100vw, 40vw"
                          className="object-cover"
                        />
                      </div>
                    </ApertureReveal>
                  </Parallax>
                </div>

                <div className="lg:col-span-7 min-w-0 space-y-4">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#A68A55] font-semibold">
                      {t.period}
                    </span>
                    <h3 className="text-2xl font-serif text-[#111111] font-normal mt-0.5">
                      {t.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#686868] font-light leading-relaxed">
                    {t.description}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-[#E5E5EA] text-xs">
                    <div>
                      <strong className="text-[#111111] font-medium">Curatorial Scope:</strong>{" "}
                      <span className="text-[#686868] font-light">{t.focus}</span>
                    </div>
                    <div>
                      <strong className="text-[#111111] font-medium">Authentication Protocol:</strong>{" "}
                      <span className="text-[#686868] font-light">{t.standards}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Curated Department Inventory */}
        {departmentAssets.length > 0 && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#E5E5EA] pb-6 gap-4">
              <div>
                <span className="text-xs uppercase tracking-[0.25em] text-[#A68A55] font-semibold block">
                  Archival Inventory
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal mt-1">
                  Curated Fine Art & Miniatures Inventory
                </h2>
              </div>
              <div className="flex items-center space-x-2 bg-[#F7F5F0] border border-[#E5E5EA] px-3.5 py-1.5 rounded-xs self-start sm:self-auto">
                <span className="text-sm">{CURRENCIES[currency]?.flag}</span>
                <span className="text-xs font-semibold text-[#111111]">
                  Active Currency: {currency} ({CURRENCIES[currency]?.symbol})
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {departmentAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="bg-[#F7F5F0] border border-[#E5E5EA] flex flex-col justify-between group hover:border-[#A68A55] transition-all duration-300 shadow-xs"
                >
                  <ApertureReveal>
                    <div data-cursor="inspect" className="relative h-56 sm:h-72 w-full bg-[#1B2A23] overflow-hidden">
                    <LuxuryImage
                      src={asset.image}
                      alt={`${asset.title} - Traditional Indian Paintings & Fine Art | DARBAAR`}
                      fallbackTitle={asset.title}
                      categoryLabel={asset.categoryLabel}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute top-3 left-3 max-w-[46%] truncate bg-black/75 text-white text-[9px] uppercase tracking-wider px-2 py-0.5 z-10">
                      {asset.referenceNumber}
                    </div>
                    <div className="absolute top-3 right-3 max-w-[46%] truncate bg-white/90 text-[#263A31] text-[9px] uppercase tracking-wider px-2 py-0.5 border border-[#E5E5EA] z-10">
                      {asset.provenanceStatus}
                    </div>
                  </div>
                  </ApertureReveal>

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

                    <div className="pt-4 border-t border-[#E5E5EA] space-y-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[10px] uppercase tracking-wider text-[#686868]">
                          Indicative Valuation:
                        </span>
                        <span className="text-sm font-serif font-bold text-[#263A31]">
                          {formatRange(asset.valuationMinUSD, asset.valuationMaxUSD)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openSpecimenModal(asset)}
                          className="w-full min-h-[44px] text-center py-2 text-[10px] uppercase tracking-[0.16em] font-medium text-[#111111] bg-white hover:bg-[#EAE5DC] border border-[#E5E5EA] transition-colors"
                        >
                          Scorecard
                        </button>
                        <button
                          type="button"
                          onClick={() => openInquiryModal(asset)}
                          className="w-full min-h-[44px] text-center py-2 text-[10px] uppercase tracking-[0.16em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                        >
                          Inquire
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Advisory Action Section */}
        <div className="p-6 sm:p-12 bg-[#263A31] text-[#F7F5F0] text-center space-y-5 sm:space-y-6 max-w-3xl mx-auto rounded-xs">
          <h2 className="text-xl sm:text-3xl font-serif text-white darbaar-balance">
            Commission a Fine Art Acquisition or Provenance Mandate
          </h2>
          <p className="text-xs sm:text-sm text-[#EAE5DC]/80 font-light max-w-xl mx-auto leading-relaxed">
            Our Senior Indic & Modern Art Advisors assist private patrons, trusts, and family offices with discreet off-market sourcing, estate appraisals, and title clearance.
          </p>
          <MagneticButton className="w-full sm:w-auto inline-block">
            <button
              type="button"
              onClick={() => openInquiryModal()}
              className="w-full sm:w-auto min-h-[44px] px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium text-[#111111] bg-[#C4AC79] hover:bg-white transition-colors"
            >
              <span className="darbaar-text-roll" data-roll="Initiate Fine Art Advisory Consultation">
                <span>Initiate Fine Art Advisory Consultation</span>
              </span>
            </button>
          </MagneticButton>
        </div>
      </section>
    </div>
  );
}
