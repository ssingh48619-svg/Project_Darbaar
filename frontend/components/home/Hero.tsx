"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Sparkles, ChevronRight } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { LuxuryImage } from "@/components/LuxuryImage";
import {
  CountUp,
  HairlineRule,
  MagneticButton,
  Parallax,
  Reveal,
  SplitLines,
} from "@/components/motion";
import { DARBAAR_APERTURE_DURATION, DARBAAR_EASE, ensureGsapPlugins, useReducedMotion } from "@/lib/motion";

// Tweakable Hero Motion Constants
const HERO_H1_STAGGER = 0.11;
const HERO_H1_DURATION = 1.25;
const HERO_COPY_DELAY = 0.35;
const HERO_CTA_DELAY = 0.5;
const PALACE_INITIAL_SCALE = 1.12;
const PALACE_PARALLAX_FROM_Y = 0;
const PALACE_PARALLAX_TO_Y = 12;
const WATCH_PARALLAX_FROM_Y = 8;
const WATCH_PARALLAX_TO_Y = -12;

export function Hero() {
  const { openInquiryModal } = useDarbaar();
  const sectionRef = useRef<HTMLElement>(null);
  const palaceFrameRef = useRef<HTMLDivElement>(null);
  const palaceScaleRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      ensureGsapPlugins();
      const frameEl = palaceFrameRef.current;
      const scaleEl = palaceScaleRef.current;
      if (!frameEl || !scaleEl || reducedMotion) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          frameEl,
          { clipPath: "inset(10% 10% 10% 10%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: DARBAAR_APERTURE_DURATION,
            ease: DARBAAR_EASE,
            clearProps: "clipPath",
          }
        );
        gsap.fromTo(
          scaleEl,
          { scale: PALACE_INITIAL_SCALE },
          {
            scale: 1,
            duration: DARBAAR_APERTURE_DURATION + 0.1,
            ease: DARBAAR_EASE,
            clearProps: "transform",
          }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const scrollToCollection = () => {
    const el = document.getElementById("curated-collection");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      ref={sectionRef}
      data-chamber="I"
      className="relative w-full min-h-[100svh] flex items-center bg-[#F7F5F0] border-b border-[#E5E5EA] overflow-hidden"
    >
      {/* Decorative Subtle Royal Watermark Texture / Framing */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#263A31_1px,transparent_1px)] [background-size:24px_24px]"></div>

      <div className="darbaar-container w-full py-12 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-14 lg:gap-16 items-center">
          {/* Left Text / Editorial Content */}
          <div className="lg:col-span-6 min-w-0 space-y-6 sm:space-y-8">
            {/* Brand Positioning Badge */}
            <Reveal direction="up" distance={16} duration={0.9} triggerOnScroll={false}>
              <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 bg-[#FFFFFF] border border-[#E5E5EA] rounded-full shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#263A31] flex-shrink-0"></span>
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#263A31] font-semibold">
                  DARBAAR • Where Heritage Meets Rarity
                </span>
              </div>
            </Reveal>

            {/* Main Headline — Masked Line-by-Line Reveal */}
            <SplitLines
              as="h1"
              stagger={HERO_H1_STAGGER}
              duration={HERO_H1_DURATION}
              triggerOnScroll={false}
              className="text-[clamp(2.5rem,5.5vw,5.25rem)] font-serif text-[#111111] leading-[1.06] font-normal tracking-tight"
              lines={[
                { text: "Extraordinary Objects." },
                {
                  text: "Enduring Legacies.",
                  className: "italic font-light text-[#263A31]",
                },
              ]}
            />

            {/* Supporting Text (60-65ch optimal reading measure) */}
            <Reveal
              direction="up"
              distance={22}
              duration={1.0}
              delay={HERO_COPY_DELAY}
              triggerOnScroll={false}
            >
              <p className="text-sm sm:text-base lg:text-lg text-[#5A5A5A] font-light leading-relaxed max-w-[62ch]">
                Private acquisition advisory, curated asset discovery, and documented provenance coordination for rare fine art, vintage timepieces, and heritage collectibles.
              </p>
            </Reveal>

            {/* Call To Actions (44px+ touch targets) */}
            <Reveal
              direction="up"
              distance={20}
              duration={1.0}
              delay={HERO_CTA_DELAY}
              triggerOnScroll={false}
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <MagneticButton className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={scrollToCollection}
                    className="darbaar-gold-sweep w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center px-7 sm:px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] border border-[#263A31] shadow-sm hover:shadow transition-colors duration-500 group"
                  >
                    <span className="darbaar-text-roll" data-roll="Curatorial Disciplines">
                      <span>Curatorial Disciplines</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform duration-500" />
                  </button>
                </MagneticButton>

                <MagneticButton className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => openInquiryModal()}
                    className="darbaar-gold-sweep w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center px-7 sm:px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-medium text-[#111111] bg-white hover:bg-[#F7F5F0] border border-[#E5E5EA] transition-colors duration-500"
                  >
                    <span className="darbaar-text-roll" data-roll="Request Private Advisory">
                      <span>Request Private Advisory</span>
                    </span>
                  </button>
                </MagneticButton>
              </div>
            </Reveal>

            <HairlineRule className="w-full h-[1px] bg-[#E5E5EA]" start="top 95%" />

            {/* Distinctive Credentials Highlight */}
            <div className="pt-1 sm:pt-2 grid grid-cols-1 min-[480px]:grid-cols-3 gap-4 text-left">
              <div>
                <p className="text-lg sm:text-2xl font-serif text-[#111111] font-normal">
                  Documented
                </p>
                <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#686868] mt-0.5 leading-snug">
                  Provenance Documentation Review
                </p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-serif text-[#111111] font-normal">
                  <CountUp end={6} />
                </p>
                <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#686868] mt-0.5 leading-snug">
                  Planned Expansion Markets
                </p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-serif text-[#111111] font-normal">NDA</p>
                <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#686868] mt-0.5 leading-snug">
                  Confidential Client Enquiries
                </p>
              </div>
            </div>
          </div>

          {/* Right Editorial Visual Composition */}
          <div className="lg:col-span-6 min-w-0 relative pb-6 sm:pb-8 lg:pb-6">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Primary Architectural / Fine Object Image — Aperture + Parallax */}
              <div
                ref={palaceFrameRef}
                data-cursor="inspect"
                className="relative h-[340px] sm:h-[480px] lg:h-[540px] w-full bg-white border border-[#E5E5EA] shadow-xl overflow-hidden"
              >
                <Parallax
                  fromYPercent={PALACE_PARALLAX_FROM_Y}
                  toYPercent={PALACE_PARALLAX_TO_Y}
                  start="top top"
                  end="bottom top"
                  className="w-full h-full"
                >
                  <div
                    ref={palaceScaleRef}
                    className="relative w-full h-full will-change-transform"
                  >
                    <LuxuryImage
                      src="/images/editorial/udaipur-palace.jpg"
                      alt="Historic Indian Royal Architecture and Heritage Aesthetics"
                      fallbackTitle="Historic Palace Architecture & Royal Ateliers"
                      categoryLabel="Heritage Ateliers"
                      fill
                      priority
                      className="object-cover object-center"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>
                </Parallax>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>

                {/* Overlaid Caption Card (offset right of floating watch inset on sm+) */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-[10.5rem] md:left-[10.25rem] xl:left-[10.75rem] sm:right-5 p-3 sm:p-4 bg-white/95 backdrop-blur-md border border-[#E5E5EA] shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#A68A55] font-semibold block">
                        Heritage Aesthetic
                      </span>
                      <p className="text-xs font-serif text-[#111111] font-medium mt-0.5">
                        Palace Ateliers & The Architectural Grandeur of Mewar
                      </p>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-mono text-[#686868]">
                      DARBAAR ARCHIVE
                    </span>
                  </div>
                </div>
              </div>

              {/* Secondary Overlapping Horological Inset — Opposite Parallax */}
              <Parallax
                fromYPercent={WATCH_PARALLAX_FROM_Y}
                toYPercent={WATCH_PARALLAX_TO_Y}
                start="top bottom"
                end="bottom top"
                className="hidden sm:block absolute -bottom-6 left-2 md:-left-4 xl:-left-8 w-36 md:w-40 xl:w-44 h-44 md:h-48 xl:h-52 z-10"
              >
                <div data-cursor="inspect" className="w-full h-full bg-white border border-[#E5E5EA] shadow-2xl p-2">
                  <div className="relative w-full h-full overflow-hidden bg-[#F7F5F0]">
                    <LuxuryImage
                      src="/images/editorial/watch-mechanical-2.jpg"
                      alt="High Horology Timepiece"
                      fallbackTitle="Perpetual Calendar Chronograph"
                      categoryLabel="Haute Horlogerie"
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-black/70 text-white p-2 text-center">
                      <span className="text-[9px] uppercase tracking-wider block font-light">
                        Rare Horology
                      </span>
                    </div>
                  </div>
                </div>
              </Parallax>

              {/* Gold Accent Corner Seal (restrained hairline ring) */}
              <div className="absolute -top-3 right-2 lg:-right-3 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#263A31] border border-[#A68A55] text-[#C4AC79] flex items-center justify-center shadow-md">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
