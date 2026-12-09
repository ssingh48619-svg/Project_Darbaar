"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Shield, Compass, Landmark, ArrowRight, FileText } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { LuxuryImage } from "@/components/LuxuryImage";
import { MagneticButton, Reveal } from "@/components/motion";

export default function AboutPage() {
  const { openInquiryModal } = useDarbaar();

  return (
    <div className="w-full bg-white min-h-screen">
      {/* Editorial Header */}
      <section className="bg-[#F7F5F0] border-b border-[#E5E5EA] py-16 sm:py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.25em] text-[#8C7243] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>The House of DARBAAR</span>
            </div>
            <h1 className="text-[clamp(2.25rem,5vw,4.25rem)] font-serif text-[#111111] font-normal leading-tight">
              Where Heritage Meets Rarity
            </h1>
            <p className="text-sm sm:text-base text-[#5A5A5A] font-light leading-relaxed max-w-[65ch]">
              DARBAAR bridges India&apos;s royal patronage traditions, rare gems, court miniatures, and mechanical curiosities, with the quiet rigor of private international auction houses.
            </p>
          </div>
        </div>
      </section>

      {/* Main Philosophy Section */}
      <section className="py-16 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal direction="up" className="lg:col-span-6 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-serif text-[#111111]">
              A Vision Rooted in Timeless Value
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-[65ch]">
              In centuries past, a royal <em>Darbaar</em> was where master painters, jewelers, and scholars presented works built to endure across generations. Objects were not treated as seasonal merchandise; they were documented and preserved.
            </p>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-[65ch]">
              Today, DARBAAR operates as a private advisory house for Fine Art, Haute Horlogerie, and Heritage Collectibles, putting archival evidence and honest condition grading ahead of volume.
            </p>
          </Reveal>

          <div className="lg:col-span-6">
            <div
              data-cursor="view"
              className="relative h-[280px] sm:h-[400px] lg:h-[460px] w-full border border-[#E5E5EA] overflow-hidden bg-[#EAE5DC]"
            >
              <LuxuryImage
                src="/images/editorial/udaipur-palace.jpg"
                alt="Palace Architecture Inspiration"
                fallbackTitle="Royal Architecture & Sovereign Heritage"
                categoryLabel="Palace Heritage"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Founder Story & Leadership Transparency */}
        <div className="bg-[#F7F5F0] border border-[#E5E5EA] p-6 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <div
              data-cursor="view"
              className="relative h-[340px] sm:h-[440px] w-full bg-[#1B2A23] border border-[#E5E5EA] overflow-hidden"
            >
              <LuxuryImage
                src="/images/editorial/founder-portrait.jpg"
                alt="Founder & Managing Partner Portrait"
                fallbackTitle="Satyam Singh, Founder & Managing Advisor"
                categoryLabel="Leadership"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#C4AC79] block">
                  Founder &amp; Managing Advisor
                </span>
                <p className="text-xl font-serif font-normal text-[#F7F5F0] mt-0.5">
                  Satyam Singh
                </p>
              </div>
            </div>
          </div>

          <Reveal direction="up" className="lg:col-span-7 space-y-5">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
              Why We Built DARBAAR
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal">
              &ldquo;Collectors deserve facts on paper, not salesmanship.&rdquo;
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-[65ch]">
              Indian miniature art, historic palace arms, and rare vintage watches often trade through opaque networks where buyers struggle to verify provenance or true physical condition before committing serious capital.
            </p>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-[65ch]">
              We started DARBAAR to bring transparent, documented due diligence to private sales, pairing direct advisory counsel with independent laboratory testing, factory archive extracts, and clear digital condition records.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => openInquiryModal()}
                  className="darbaar-gold-sweep min-h-[44px] inline-flex items-center space-x-2 px-6 py-3 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors"
                >
                  <span>Speak With Our Desk</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C4AC79]" />
                </button>
              </MagneticButton>
              <Link
                href="/provenance"
                className="darbaar-gold-sweep min-h-[44px] inline-flex items-center space-x-2 px-5 py-3 text-xs uppercase tracking-[0.18em] font-medium text-[#263A31] border border-[#E5E5EA] bg-white hover:border-[#A68A55] transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#8C7243]" />
                <span>View Sample Dossier</span>
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Core Principles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[#E5E5EA]">
          <div className="space-y-3">
            <Landmark className="w-6 h-6 text-[#8C7243]" />
            <h3 className="text-lg font-serif text-[#111111]">Historical Merit</h3>
            <p className="text-xs text-[#5A5A5A] font-light leading-relaxed">
              We focus solely on objects of genuine historical value, prioritizing intact originality over short-lived trends.
            </p>
          </div>

          <div className="space-y-3">
            <Shield className="w-6 h-6 text-[#8C7243]" />
            <h3 className="text-lg font-serif text-[#111111]">Strict Confidentiality</h3>
            <p className="text-xs text-[#5A5A5A] font-light leading-relaxed">
              Every mandate runs under mutual non-disclosure. Client identities stay private across inspections and settlements.
            </p>
          </div>

          <div className="space-y-3">
            <Compass className="w-6 h-6 text-[#8C7243]" />
            <h3 className="text-lg font-serif text-[#111111]">Verifiable Records</h3>
            <p className="text-xs text-[#5A5A5A] font-light leading-relaxed">
              Catalogue dossiers rely on third-party laboratory results, maker archives, and documented ownership chains.
            </p>
          </div>
        </div>

        {/* Honest Stage & Demonstration Notice */}
        <div className="p-6 bg-[#F7F5F0] border border-[#E5E5EA] text-xs text-[#5A5A5A] space-y-2">
          <p className="font-semibold text-[#111111]">Platform Stage &amp; Transparency Notice:</p>
          <p className="font-light leading-relaxed max-w-[75ch]">
            DARBAAR is actively building its private advisory network across India and international partner hubs. Catalogue items carrying a &ldquo;Demonstration&rdquo; badge and sample reports on this site illustrate how our documentation works; real private sourcing requests and inquiries submitted via our forms go directly to our team.
          </p>
        </div>
      </section>
    </div>
  );
}
