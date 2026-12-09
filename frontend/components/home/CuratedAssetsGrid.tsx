"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ShieldCheck, ArrowRight, ArrowUpRight } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { LuxuryImage } from "@/components/LuxuryImage";
import { HairlineRule, MagneticButton, Reveal, SplitLines } from "@/components/motion";
import {
  DARBAAR_EASE,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

// Tweakable Disciplines Motion Constants
const INACTIVE_DISCIPLINE_OPACITY = 0.3;
const WIPE_DURATION = 0.95;
const PIN_TOP_OFFSET_PX = 108;

export function CuratedAssetsGrid() {
  const { openInquiryModal } = useDarbaar();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const reducedMotion = useReducedMotion();

  const splitWrapperRef = useRef<HTMLDivElement>(null);
  const leftStageRef = useRef<HTMLDivElement>(null);
  const rightListRef = useRef<HTMLDivElement>(null);
  const imageLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const prevActiveRef = useRef(0);

  const disciplines = [
    {
      id: "fine-art",
      title: "Imperial Fine Art & Miniatures",
      subtitle: "18th-Century Court Ateliers & Modernist Sculptures",
      image: "/images/museum/pahari-nurpur.jpg",
      description:
        "Specializing in the royal ateliers of Mewar, Kangra, Kishangarh, and Mughal courts, executed with mineral pigments and gold foil on wasli paper, alongside significant post-war European modernist sculptures.",
      standards: [
        "Primary source archival epigraph translation (Takri, Devanagari, Persian)",
        "Non-invasive infrared reflectography & pigment spectrometry",
        "Clearance under national & international cultural property treaties",
      ],
      link: "/fine-art",
    },
    {
      id: "timepieces",
      title: "Haute Horlogerie & Rare Complications",
      subtitle: "Historical Complications & Neo-Vintage Masterworks",
      image: "/images/editorial/watch-mechanical-1.jpg",
      description:
        "Curating investment-grade complications from Patek Philippe, F.P. Journe, Audemars Piguet, and Vacheron Constantin. Prioritizing unpolished factory case geometry, documented archive extracts, and pristine period dials.",
      standards: [
        "Official Extract from the Archives coordination in Geneva",
        "Microscopic case bevel integrity & hallmarking verification",
        "Timing diagnostic & amplitude testing in secure vault suites",
      ],
      link: "/timepieces",
    },
    {
      id: "collectibles",
      title: "Palace Toshakhana & Royal Antiquities",
      subtitle: "Imperial Arms, Carved Jade & Ceremonial Regalia",
      image: "/images/museum/kundan-enamel.jpg",
      description:
        "Documenting sovereign court regalia, crucible wootz steel blades with jauhar crystallization, carved nephrite jade hilts, and royal gemstone insignia preserved from royal treasury inventories.",
      standards: [
        "Metallurgical alloy testing & crucible steel carbon verification",
        "Royal Toshakhana inventory cross-referencing",
        "Gemmological origin determination for untreated royal stones",
      ],
      link: "/collectibles",
    },
  ];

  // Pinned Artifact Provenance Chapter + scrub-driven active chamber tracking
  useGSAP(
    () => {
      ensureGsapPlugins();
      const wrapper = splitWrapperRef.current;
      const leftStage = leftStageRef.current;
      const rightList = rightListRef.current;
      if (!wrapper || !leftStage || !rightList) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (pointer: fine)", () => {
        setIsDesktop(true);
        const items = rightList.querySelectorAll<HTMLElement>("[data-discipline-step]");

        if (!reducedMotion) {
          ScrollTrigger.create({
            trigger: wrapper,
            start: `top ${PIN_TOP_OFFSET_PX}px`,
            end: () =>
              `+=${Math.max(0, rightList.offsetHeight - leftStage.offsetHeight)}`,
            pin: ".artifact-media",
            pinSpacing: false,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const count = Math.max(1, items.length);
              const idx = Math.min(count - 1, Math.floor(self.progress * count));
              setActiveIndex(idx);
            },
          });
        } else {
          items.forEach((item, idx) => {
            ScrollTrigger.create({
              trigger: item,
              start: "top 58%",
              end: "bottom 42%",
              onEnter: () => setActiveIndex(idx),
              onEnterBack: () => setActiveIndex(idx),
            });
          });
        }

        return () => {
          setIsDesktop(false);
        };
      });

      mm.add("(max-width: 1023px), (pointer: coarse)", () => {
        setIsDesktop(false);
        setActiveIndex(0);
      });

      return () => mm.revert();
    },
    { scope: splitWrapperRef, dependencies: [reducedMotion] }
  );

  // Clip-path cross-fade wipe on the pinned .artifact-media frame
  useGSAP(
    () => {
      const prevIdx = prevActiveRef.current;
      prevActiveRef.current = activeIndex;

      const nextLayer = imageLayerRefs.current[activeIndex];
      if (!nextLayer) return;

      imageLayerRefs.current.forEach((layer, idx) => {
        if (!layer) return;
        if (idx === activeIndex) {
          gsap.set(layer, { zIndex: 2 });
        } else if (idx === prevIdx) {
          gsap.set(layer, { zIndex: 1 });
        } else {
          gsap.set(layer, { zIndex: 0, opacity: 0 });
        }
      });

      if (reducedMotion || prevIdx === activeIndex) {
        gsap.set(nextLayer, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }

      gsap.fromTo(
        nextLayer,
        { clipPath: "inset(10% 10% 10% 10%)", opacity: 0.45 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: WIPE_DURATION,
          ease: DARBAAR_EASE,
          overwrite: "auto",
        }
      );
    },
    { dependencies: [activeIndex, reducedMotion] }
  );

  return (
    <section
      id="curated-collection"
      data-chamber="III"
      className="py-20 sm:py-32 lg:py-36 bg-[#F7F5F0] border-b border-[#E5E5EA] overflow-x-hidden"
    >
      <div className="darbaar-container space-y-12 sm:space-y-16">
        {/* Section Heading */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
            <div className="space-y-2">
              <Reveal direction="up" duration={0.9}>
                <span className="text-xs uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
                  Curatorial Scope & Departmental Focus
                </span>
              </Reveal>
              <SplitLines
                as="h2"
                lines={[{ text: "Three Curatorial Disciplines of DARBAAR" }]}
                className="text-[clamp(1.85rem,3.6vw,3.15rem)] font-serif text-[#111111] font-normal leading-tight"
              />
              <Reveal direction="up" delay={0.12} duration={0.95}>
                <p className="text-xs sm:text-sm text-[#5A5A5A] font-light max-w-[65ch] leading-relaxed">
                  DARBAAR operates as a private advisory house, handling confidential due diligence and off-market sourcing across three historical disciplines.
                </p>
              </Reveal>
            </div>

            <MagneticButton className="w-full md:w-auto flex-shrink-0">
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="darbaar-gold-sweep w-full md:w-auto min-h-[44px] inline-flex items-center justify-center space-x-2 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] px-6 py-3 transition-colors duration-500"
              >
                <span className="darbaar-text-roll" data-roll="Retain Advisory Desk">
                  <span>Retain Advisory Desk</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C4AC79]" />
              </button>
            </MagneticButton>
          </div>
          <HairlineRule className="w-full h-[1px] bg-[#E5E5EA]" />
        </div>

        {/* Pinned Split Editorial Stage (Desktop) / Stacked Reveal (Mobile) */}
        <div
          ref={splitWrapperRef}
          className="bg-[#263A31] text-[#F7F5F0] border border-[#1B2A23] p-5 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start shadow-sm"
        >
          {/* Left Pinned Visual Frame (.artifact-media on Desktop Only) */}
          <div ref={leftStageRef} data-cursor="inspect" className="artifact-media hidden lg:block lg:col-span-5 min-w-0">
            <div className="relative h-[460px] xl:h-[520px] w-full bg-[#1B2A23] overflow-hidden border border-[#344D42] shadow-xl">
              {disciplines.map((item, idx) => (
                <div
                  key={item.id}
                  ref={(el) => {
                    imageLayerRefs.current[idx] = el;
                  }}
                  style={{
                    opacity: idx === 0 ? 1 : 0,
                    zIndex: idx === 0 ? 2 : 0,
                  }}
                  className="absolute inset-0 w-full h-full"
                >
                  <LuxuryImage
                    src={item.image}
                    alt={item.title}
                    fallbackTitle={item.title}
                    categoryLabel={item.subtitle}
                    fill
                    className="object-cover"
                    sizes="40vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none"></div>
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-[#C4AC79] block">
                      Curatorial Focus 0{idx + 1}
                    </span>
                    <p className="text-xl font-serif font-medium mt-1 text-[#F7F5F0]">
                      {item.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Scrolling Disciplines Column */}
          <div ref={rightListRef} className="lg:col-span-7 min-w-0 space-y-8 lg:space-y-20 lg:py-4">
            {disciplines.map((item, index) => {
              const isActive = !isDesktop || activeIndex === index;
              return (
                <Reveal
                  key={item.id}
                  direction="up"
                  distance={24}
                  duration={1.0}
                  triggerOnScroll={!isDesktop}
                >
                  <div
                    data-discipline-step=""
                    style={{
                      opacity: isDesktop
                        ? isActive
                          ? 1
                          : INACTIVE_DISCIPLINE_OPACITY
                        : 1,
                    }}
                    className={`bg-[#1B2A23]/80 lg:bg-transparent border border-[#344D42] lg:border-0 lg:border-l-2 p-5 sm:p-6 lg:p-0 lg:pl-8 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] space-y-5 ${
                      isActive ? "lg:border-[#C4AC79]" : "lg:border-[#344D42]"
                    }`}
                  >
                    {/* Mobile Inline Image (Hidden on Desktop where Left Frame is Pinned) */}
                    <div className="lg:hidden relative h-56 sm:h-72 w-full bg-[#1B2A23] overflow-hidden border border-[#344D42]">
                      <LuxuryImage
                        src={item.image}
                        alt={item.title}
                        fallbackTitle={item.title}
                        categoryLabel={item.subtitle}
                        fill
                        className="object-cover"
                        sizes="100vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"></div>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <span className="text-[10px] uppercase tracking-[0.25em] text-[#C4AC79] block">
                          Curatorial Focus 0{index + 1}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase tracking-[0.25em] text-[#C4AC79] font-semibold block">
                        0{index + 1} • {item.subtitle}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-serif text-[#F7F5F0] font-normal leading-snug darbaar-balance">
                        {item.title}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm text-[#EAE5DC]/80 font-light leading-relaxed">
                      {item.description}
                    </p>

                    {/* Standards Checklist */}
                    <div className="space-y-2.5 pt-3 border-t border-[#344D42]">
                      <p className="text-[11px] uppercase tracking-wider text-[#C4AC79] font-medium">
                        DARBAAR Acquisition & Stewardship Protocols:
                      </p>
                      <div className="space-y-2 text-xs text-[#EAE5DC]/90">
                        {item.standards.map((std, sIdx) => (
                          <div key={sIdx} className="flex items-start space-x-2.5">
                            <ShieldCheck className="w-4 h-4 text-[#C4AC79] flex-shrink-0 mt-0.5" />
                            <span className="font-light">{std}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Direct Department Link & Advisory CTA */}
                    <div className="pt-3 flex flex-wrap items-center gap-4">
                      <Link
                        href={item.link}
                        className="darbaar-gold-sweep min-h-[44px] inline-flex items-center space-x-1.5 py-2 text-xs uppercase tracking-[0.18em] text-[#F7F5F0] hover:text-[#C4AC79] font-medium transition-colors"
                      >
                        <span>Read Department Treatise</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => openInquiryModal()}
                        className="darbaar-gold-sweep min-h-[44px] inline-flex items-center space-x-1.5 py-2 text-xs uppercase tracking-[0.18em] text-[#C4AC79] hover:text-white font-medium transition-colors"
                      >
                        <span>Commission Sourcing Mandate</span>
                      </button>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* Institutional Statement Box */}
        <Reveal direction="up" duration={1.0}>
          <div className="p-6 sm:p-10 bg-white border border-[#E5E5EA] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left min-w-0">
              <h3 className="text-lg sm:text-xl font-serif text-[#111111]">
                Seeking Specific Archival Heirlooms or Sourcing Mandates?
              </h3>
              <p className="text-xs text-[#686868] font-light max-w-xl">
                DARBAAR does not publicly display private client inventory. All transactions and sourcing requests are conducted discreetly under mutual non-disclosure agreements.
              </p>
            </div>
            <MagneticButton className="w-full md:w-auto flex-shrink-0">
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="darbaar-gold-sweep w-full md:w-auto min-h-[44px] px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-medium text-white bg-[#263A31] hover:bg-[#1B2A23] transition-colors duration-500"
              >
                <span className="darbaar-text-roll" data-roll="Initiate Confidential Consultation">
                  <span>Initiate Confidential Consultation</span>
                </span>
              </button>
            </MagneticButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
