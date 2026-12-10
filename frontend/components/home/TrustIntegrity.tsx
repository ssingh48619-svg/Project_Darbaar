"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { UserCheck, FileCheck, SearchCode, Eye, ShieldCheck, FileKey } from "lucide-react";
import { HairlineRule, Reveal, SplitLines } from "@/components/motion";
import {
  DARBAAR_EASE,
  DARBAAR_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

// Tweakable Verification Timeline Constants
const ALTERNATE_SLIDE_X = 42;
const STEP_REVEAL_DURATION = 1.05;
const NODE_PULSE_DURATION = 0.75;

export function TrustIntegrity() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const svgPathRef = useRef<SVGPathElement>(null);
  const reducedMotion = useReducedMotion();

  const steps = [
    {
      title: "Seller Identity Due Diligence",
      desc: "Identity and ownership declaration screening on consigning parties prior to private mandate review.",
      icon: UserCheck,
    },
    {
      title: "Seller-Provided Documentation",
      desc: "Intake of owner photographs, purchase receipts, serial records, and written provenance histories. Submissions alone do not establish verification.",
      icon: FileCheck,
    },
    {
      title: "Preliminary Document Review",
      desc: "Internal completeness check against historical catalogues, export records, and reference archives prior to specialist referral.",
      icon: SearchCode,
    },
    {
      title: "Partner-Enabled Physical Inspection",
      desc: "Where arranged, physical condition examination and imaging conducted with independent specialists by advance appointment.",
      icon: Eye,
    },
    {
      title: "Independent Expert Assessment",
      desc: "Optional coordination with manufacturer heritage departments, independent horologists, or specialist art scholars for external opinions.",
      icon: ShieldCheck,
    },
    {
      title: "Verified Provenance & Confidentiality",
      desc: "External verification badges appear only when an authorized verification record is stored. Unverified entries are labeled clearly as not yet established.",
      icon: FileKey,
    },
  ];

  useGSAP(
    () => {
      ensureGsapPlugins();
      const container = timelineRef.current;
      const svgPath = svgPathRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

    const setupTimeline = (isDesktop: boolean) => {
      const rows = container.querySelectorAll<HTMLElement>("[data-verify-row]");
      const cards = container.querySelectorAll<HTMLElement>("[data-verify-card]");
      const nodes = container.querySelectorAll<HTMLElement>("[data-verify-node]");
      const rings = container.querySelectorAll<HTMLElement>("[data-verify-ring]");

      if (reducedMotion || !isDesktop) {
        if (svgPath) {
          gsap.set(svgPath, { strokeDasharray: "none", strokeDashoffset: 0 });
        }
        cards.forEach((card, idx) => {
          const row = rows[idx];
          gsap.fromTo(
            card,
            { opacity: 0, y: reducedMotion ? 0 : 20 },
            {
              opacity: 1,
              y: 0,
              duration: reducedMotion ? DARBAAR_REDUCED_DURATION : 0.9,
              ease: DARBAAR_EASE,
              clearProps: "transform",
              scrollTrigger: { trigger: row || container, start: "top 88%", once: true },
            }
          );
        });
        return;
      }

      // Draw vertical SVG line via stroke-dashoffset scrub
      if (svgPath) {
        const length = svgPath.getTotalLength();
        gsap.set(svgPath, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        gsap.to(svgPath, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top 78%",
            end: "bottom 72%",
            scrub: true,
          },
        });
      }

      // Alternating card entrance + single node pulse per step
      rows.forEach((row, idx) => {
        const card = cards[idx];
        const node = nodes[idx];
        const ring = rings[idx];

        if (card) {
          const fromVars = isDesktop
            ? { opacity: 0, x: idx % 2 === 0 ? -ALTERNATE_SLIDE_X : ALTERNATE_SLIDE_X }
            : { opacity: 0, y: 24 };

          gsap.fromTo(card, fromVars, {
            opacity: 1,
            x: 0,
            y: 0,
            duration: STEP_REVEAL_DURATION,
            ease: DARBAAR_EASE,
            clearProps: "transform",
            scrollTrigger: {
              trigger: row,
              start: "top 86%",
              once: true,
            },
          });
        }

        if (node) {
          gsap.fromTo(
            node,
            { scale: 0.85 },
            {
              scale: 1.25,
              duration: NODE_PULSE_DURATION * 0.5,
              ease: DARBAAR_EASE,
              yoyo: true,
              repeat: 1,
              clearProps: "transform",
              scrollTrigger: {
                trigger: row,
                start: "top 84%",
                once: true,
              },
            }
          );
        }

        if (ring) {
          gsap.fromTo(
            ring,
            { scale: 0.9, opacity: 0.85 },
            {
              scale: 2.0,
              opacity: 0,
              duration: NODE_PULSE_DURATION + 0.25,
              ease: DARBAAR_EASE,
              scrollTrigger: {
                trigger: row,
                start: "top 84%",
                once: true,
              },
            }
          );
        }
      });
    };

    mm.add("(min-width: 1024px) and (pointer: fine)", () => {
      setupTimeline(true);
    });

    mm.add("(max-width: 1023px), (pointer: coarse)", () => {
      setupTimeline(false);
    });

    return () => mm.revert();
  },
    { scope: timelineRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      data-chamber="IV"
      className="py-20 sm:py-32 lg:py-36 bg-[#FFFFFF] border-b border-[#E5E5EA] overflow-x-hidden"
    >
      <div className="darbaar-container">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-20">
          <Reveal direction="up" duration={0.9}>
            <span className="text-xs uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
              Verification Protocol & Methodology
            </span>
          </Reveal>
          <SplitLines
            as="h2"
            lines={[{ text: "Every Detail Matters." }]}
            className="text-[clamp(1.85rem,3.6vw,3.35rem)] font-serif text-[#111111] font-normal leading-tight"
          />
          <Reveal direction="up" delay={0.1} duration={0.95}>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed pt-1 max-w-[62ch] mx-auto">
              Every object entering our registry undergoes a documented six-stage physical and archival review before presentation.
            </p>
          </Reveal>
          <HairlineRule className="w-24 h-[1px] bg-[#A68A55]/70 mx-auto mt-4" />
        </div>

        {/* 6 Step Connected SVG Spine Timeline */}
        <div ref={timelineRef} className="relative max-w-5xl mx-auto py-4">
          {/* Vertical SVG Spine (Left on mobile, Center on md+) */}
          <div
            aria-hidden="true"
            className="absolute left-5 md:left-1/2 top-0 bottom-0 w-4 -translate-x-1/2 pointer-events-none"
          >
            {/* Subtle background track */}
            <svg
              className="w-full h-full"
              viewBox="0 0 16 1000"
              preserveAspectRatio="none"
            >
              <path
                d="M 8 0 L 8 1000"
                stroke="#E5E5EA"
                strokeWidth="2"
                fill="none"
              />
              <path
                ref={svgPathRef}
                d="M 8 0 L 8 1000"
                stroke="#A68A55"
                strokeWidth="2"
                fill="none"
              />
            </svg>
          </div>

          <div className="space-y-8 md:space-y-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isLeft = idx % 2 === 0;
              return (
                <div
                  key={idx}
                  data-verify-row=""
                  className="relative grid grid-cols-1 md:grid-cols-2 items-center gap-6 md:gap-14 pl-12 md:pl-0"
                >
                  {/* Node Marker on Spine */}
                  <div className="absolute left-5 md:left-1/2 top-6 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 z-10 flex items-center justify-center">
                    <span
                      data-verify-ring=""
                      aria-hidden="true"
                      className="absolute w-9 h-9 rounded-full border border-[#A68A55] opacity-0 pointer-events-none"
                    />
                    <div
                      data-verify-node=""
                      className="w-9 h-9 rounded-full bg-[#263A31] border-2 border-[#C4AC79] text-[#F7F5F0] flex items-center justify-center text-[11px] font-mono font-semibold shadow-sm will-change-transform"
                    >
                      0{idx + 1}
                    </div>
                  </div>

                  {/* Step Card positioned on Left or Right on Desktop */}
                  <div
                    className={`min-w-0 overflow-hidden ${
                      isLeft
                        ? "md:col-start-1 md:pr-4"
                        : "md:col-start-2 md:pl-4"
                    }`}
                  >
                    <div
                      data-verify-card=""
                      className="p-5 sm:p-6 bg-[#F7F5F0] border border-[#E5E5EA] space-y-3 hover:border-[#A68A55] transition-colors duration-500"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-full bg-white border border-[#E5E5EA] flex items-center justify-center text-[#263A31]">
                          <Icon className="w-4 h-4 text-[#A68A55]" />
                        </div>
                        <span className="text-[11px] font-mono text-[#A68A55] font-semibold">
                          STEP 0{idx + 1}
                        </span>
                      </div>
                      <h3 className="text-base font-serif font-medium text-[#111111]">
                        {step.title}
                      </h3>
                      <p className="text-xs text-[#686868] font-light leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Responsible Compliance Disclosure */}
        <Reveal direction="up" duration={0.95}>
          <div className="mt-12 p-6 bg-[#F7F5F0] border-l-4 border-[#A68A55] text-xs text-[#686868] space-y-1 max-w-5xl mx-auto">
            <p className="font-semibold text-[#111111]">
              Verification Transparency Disclosure:
            </p>
            <p className="font-light leading-relaxed">
              DARBAAR coordinates documentation review and third-party specialist introductions, and does not issue unilateral guarantees of authenticity, value, or future return. Seller uploads and preliminary checks do not establish verified provenance unless supported by an authorized external assessment record.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
