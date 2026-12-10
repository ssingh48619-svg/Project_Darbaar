"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BookOpen, KeyRound, ShieldAlert, Layers, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { HairlineRule, Reveal, SplitLines } from "@/components/motion";
import {
  DARBAAR_EASE,
  DARBAAR_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

// Tweakable Advisory Motion Constants
const NUMERAL_FILL_DURATION = 1.1;
const CARD_REVEAL_DURATION = 1.0;
const CARD_STAGGER = 0.1;

export function AdvisoryPillars() {
  const { openInquiryModal } = useDarbaar();
  const pillarsWrapRef = useRef<HTMLDivElement>(null);
  const leftLineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const pillars = [
    {
      id: "provenance-research",
      number: "01",
      title: "Provenance Documentation Review",
      subtitle: "Archival Lineage & Historical Tracing",
      icon: BookOpen,
      tier: "Currently Operational",
      scope: "Currently Operational • Conducted by DARBAAR Advisory",
      description:
        "Preliminary review of seller-provided ownership records, export manifests, exhibition catalogues raisonnés, and estate inventories before independent specialist escalation.",
      details: [
        "Review of seller-provided records and historical manifests",
        "Clear distinction between preliminary notes and verified lineage",
        "Export and cultural-property documentation screening",
      ],
    },
    {
      id: "private-acquisition",
      number: "02",
      title: "Private Acquisition & Consignment",
      subtitle: "Confidential Client Advisory",
      icon: KeyRound,
      tier: "Currently Operational",
      scope: "Currently Operational • Coordinated by DARBAAR",
      description:
        "Private sourcing mandates and consignment introductions conducted away from public auction exposure, with transparent scope and independent settlement options.",
      details: [
        "Confidential sourcing mandates and private negotiations",
        "Structured intake and seller-provided asset documentation",
        "Settlement may be coordinated through independently selected and appropriately licensed third-party providers",
      ],
    },
    {
      id: "independent-authentication",
      number: "03",
      title: "Independent Expert Coordination",
      subtitle: "Partner-Enabled Third-Party Assessment",
      icon: ShieldAlert,
      tier: "Partner-Enabled",
      scope: "Partner-Enabled • External Specialists & Maisons",
      description:
        "DARBAAR does not self-certify authenticity. Where requested or applicable, we coordinate external reviews with manufacturer heritage departments, horologists, and conservation specialists.",
      details: [
        "Manufacturer heritage archive extract applications",
        "Third-party pigment, metallurgical, or horological examination",
        "External written condition opinions with clear verification status",
      ],
    },
    {
      id: "collection-management",
      number: "04",
      title: "Collection Advisory & Future Custody",
      subtitle: "Digital Cataloguing & Planned Expansion",
      icon: Layers,
      tier: "Planned",
      scope: "Operational Digital Ledger • Vault Integrations Planned",
      description:
        "Digital collection record-keeping and independent valuation referrals, alongside planned future expansion markets and third-party vault custody integrations.",
      details: [
        "Private digital ledger with multi-currency tracking",
        "External insurance and appraisal specialist referrals",
        "Planned expansion markets (Geneva, London, New York, Singapore, Mumbai, Dubai)",
      ],
    },
  ];

  useGSAP(
    () => {
      ensureGsapPlugins();
      const wrap = pillarsWrapRef.current;
      const leftLine = leftLineRef.current;
      if (!wrap) return;

      const mm = gsap.matchMedia();

      const setup = (desktopMotion: boolean) => {
        const cards = wrap.querySelectorAll<HTMLElement>("[data-advisory-card]");
        const numeralFills = wrap.querySelectorAll<HTMLElement>("[data-numeral-fill]");

        if (reducedMotion || !desktopMotion) {
          if (leftLine) gsap.set(leftLine, { scaleY: 1 });
          numeralFills.forEach((n) => gsap.set(n, { clipPath: "inset(0% 0% 0% 0%)" }));
          gsap.fromTo(
            cards,
            { opacity: 0 },
            {
              opacity: 1,
              duration: DARBAAR_REDUCED_DURATION,
              stagger: 0.08,
              ease: DARBAAR_EASE,
              scrollTrigger: { trigger: wrap, start: "top 84%", once: true },
            }
          );
          return;
        }

        if (leftLine) {
          gsap.fromTo(
            leftLine,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: wrap,
                start: "top 78%",
                end: "bottom 70%",
                scrub: true,
              },
            }
          );
        }

        gsap.fromTo(
          cards,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: CARD_REVEAL_DURATION,
            stagger: CARD_STAGGER,
            ease: DARBAAR_EASE,
            clearProps: "transform",
            scrollTrigger: {
              trigger: wrap,
              start: "top 84%",
              once: true,
            },
          }
        );

        numeralFills.forEach((fillEl, idx) => {
          const card = cards[idx];
          if (!card) return;
          gsap.fromTo(
            fillEl,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: NUMERAL_FILL_DURATION,
              delay: 0.12 + idx * 0.06,
              ease: DARBAAR_EASE,
              scrollTrigger: {
                trigger: card,
                start: "top 85%",
                once: true,
              },
            }
          );
        });
      };

      mm.add("(min-width: 1024px) and (pointer: fine)", () => setup(true));
      mm.add("(max-width: 1023px), (pointer: coarse)", () => setup(false));

      return () => mm.revert();
    },
    { scope: pillarsWrapRef, dependencies: [reducedMotion] }
  );

  return (
    <section className="py-20 sm:py-32 lg:py-36 bg-white border-b border-[#E5E5EA] overflow-x-hidden">
      <div className="darbaar-container">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-20">
          <Reveal direction="up" duration={0.9}>
            <span className="text-xs uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
              Advisory & Stewardship
            </span>
          </Reveal>
          <SplitLines
            as="h2"
            lines={[
              { text: "Beyond Acquisition." },
              { text: "A Commitment to Preservation.", className: "italic text-[#263A31]" },
            ]}
            className="text-[clamp(1.85rem,3.6vw,3.35rem)] font-serif text-[#111111] font-normal leading-tight"
          />
          <Reveal direction="up" delay={0.12} duration={0.95}>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed pt-2 max-w-[65ch] mx-auto">
              Independent guidance for collectors, families, and trusts—separating direct advisory counsel from third-party scientific verification.
            </p>
          </Reveal>
          <HairlineRule className="w-24 h-[1px] bg-[#A68A55]/70 mx-auto mt-4" />
        </div>

        {/* 4 Pillars Grid with Left Scrubbed Gold Line */}
        <div ref={pillarsWrapRef} className="relative pl-5 sm:pl-8">
          {/* Static background track */}
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#E5E5EA]"
          />
          {/* Scrubbed active gold line */}
          <div
            ref={leftLineRef}
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#A68A55] via-[#C4AC79] to-[#A68A55] origin-top will-change-transform"
            style={{ transform: "scaleY(0)" }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.id}
                  data-advisory-card=""
                  className="min-w-0 bg-[#F7F5F0] border border-[#E5E5EA] p-5 sm:p-8 flex flex-col justify-between group hover:border-[#A68A55] transition-colors duration-500"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-4">
                      <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
                        <Icon className="w-5 h-5 text-[#A68A55]" />
                      </div>

                      {/* Big Outlined Numeral 01-04 that fills with Gold */}
                      <div className="relative flex items-baseline space-x-2 select-none">
                        <span className="text-[10px] font-serif text-[#A68A55] tracking-widest uppercase">
                          Pillar
                        </span>
                        <div className="relative text-4xl sm:text-5xl font-serif font-normal leading-none">
                          <span className="darbaar-numeral-outline block">
                            {pillar.number}
                          </span>
                          <span
                            data-numeral-fill=""
                            aria-hidden="true"
                            className="absolute inset-0 text-[#A68A55] block"
                          >
                            {pillar.number}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xl font-serif text-[#111111] font-normal darbaar-balance">
                          {pillar.title}
                        </h3>
                        <p className="text-xs text-[#A68A55] tracking-wide mt-0.5">
                          {pillar.subtitle}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-medium bg-white border border-[#E5E5EA] text-[#263A31] flex-shrink-0">
                        {pillar.tier}
                      </span>
                    </div>

                    {/* Clear Scope Distinction */}
                    <div className="p-2.5 bg-white border border-[#E5E5EA] rounded-xs text-[11px] text-[#263A31] font-medium flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-[#A68A55] flex-shrink-0"></span>
                      <span>{pillar.scope}</span>
                    </div>

                    <p className="text-xs text-[#686868] font-light leading-relaxed">
                      {pillar.description}
                    </p>

                    <div className="space-y-2 pt-2 border-t border-[#E5E5EA]/70">
                      {pillar.details.map((detail, dIdx) => (
                        <div key={dIdx} className="flex items-start space-x-2 text-xs text-[#111111]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#263A31] flex-shrink-0 mt-0.5" />
                          <span className="font-light">{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#E5E5EA]">
                    <button
                      type="button"
                      onClick={() => openInquiryModal()}
                      className="darbaar-gold-sweep min-h-[44px] inline-flex items-center space-x-2 py-2 text-xs uppercase tracking-[0.18em] font-medium text-[#263A31] hover:text-[#A68A55] transition-colors text-left"
                    >
                      <span>Consult on {pillar.title}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
