"use client";

import React, { useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Lock, FileSearch, Handshake, Scale, ArrowRight } from "lucide-react";
import { useDarbaar } from "@/features/context/DarbaarContext";
import { MagneticButton, Reveal, SplitLines } from "@/components/motion";
import { DARBAAR_EASE, ensureGsapPlugins, useReducedMotion } from "@/lib/motion";

// Tweakable Private Treaty Banner Motion Constants
const INITIAL_WORD_OPACITY = 0.2;
const DARK_SHIFT_MAX_OPACITY = 0.65;
const CTA_REVEAL_PROGRESS = 0.95;

const TREATY_PARAGRAPH =
  "The world's most extraordinary objects seldom cross public auction podiums. DARBAAR provides discreet brokerage, private treaty mediation, and bespoke acquisition advisory for high-net-worth patrons, family offices, and institutions.";

export function PrivateSales() {
  const { openInquiryModal } = useDarbaar();
  const sectionRef = useRef<HTMLElement>(null);
  const darkShiftRef = useRef<HTMLDivElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const words = useMemo(() => TREATY_PARAGRAPH.split(" "), []);

  const services = [
    {
      title: "Private Sourcing Mandates",
      desc: "Retain DARBAAR to source specific museum-tier horological references, Indian miniature paintings, or royal armory pieces from off-market private estates.",
      icon: FileSearch,
    },
    {
      title: "Discreet Seller Representation",
      desc: "Consign significant assets without public auction cataloguing or price exposure. Direct introduction to qualified private collectors under binding NDAs.",
      icon: Handshake,
    },
    {
      title: "Confidential Client Enquiries",
      desc: "Complete anonymity for principals. All discussions and negotiations are fronted by Senior DARBAAR Partners with rigorous privacy safeguards.",
      icon: Lock,
    },
    {
      title: "Collection Succession Consultation",
      desc: "Structuring long-term preservation, physical vaulting coordination across Zurich and Geneva free ports, and multi-generational collection transfer.",
      icon: Scale,
    },
  ];

  useGSAP(
    () => {
      ensureGsapPlugins();
      const section = sectionRef.current;
      const darkShift = darkShiftRef.current;
      const paragraph = paragraphRef.current;
      const ctaWrap = ctaWrapRef.current;
      if (!section || !paragraph) return;

      const mm = gsap.matchMedia();

      const setup = (desktopMotion: boolean) => {
        const wordEls = paragraph.querySelectorAll<HTMLElement>("[data-scrub-word]");

        if (reducedMotion || !desktopMotion) {
          gsap.set(wordEls, { opacity: 1 });
          if (darkShift) gsap.set(darkShift, { opacity: 0.35 });
          if (ctaWrap) gsap.set(ctaWrap, { opacity: 1, y: 0 });
          return;
        }

        if (darkShift) {
          gsap.fromTo(
            darkShift,
            { opacity: 0 },
            {
              opacity: DARK_SHIFT_MAX_OPACITY,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 85%",
                end: "center center",
                scrub: true,
              },
            }
          );
        }

        let ctaRevealed = false;
        const revealCta = () => {
          if (ctaRevealed || !ctaWrap) return;
          ctaRevealed = true;
          gsap.to(ctaWrap, {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: DARBAAR_EASE,
            clearProps: "transform",
          });
        };

        if (ctaWrap) {
          gsap.set(ctaWrap, { opacity: 0, y: 16 });
        }

        if (wordEls.length) {
          gsap.fromTo(
            wordEls,
            { opacity: INITIAL_WORD_OPACITY },
            {
              opacity: 1,
              stagger: 0.08,
              ease: "none",
              scrollTrigger: {
                trigger: paragraph,
                start: "top 84%",
                end: "bottom 50%",
                scrub: true,
                onUpdate: (self) => {
                  if (self.progress >= CTA_REVEAL_PROGRESS) {
                    revealCta();
                  }
                },
                onLeave: revealCta,
              },
            }
          );
        } else {
          revealCta();
        }
      };

      mm.add("(min-width: 1024px) and (pointer: fine)", () => setup(true));
      mm.add("(max-width: 1023px), (pointer: coarse)", () => setup(false));

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      className="relative py-20 sm:py-32 lg:py-36 bg-[#263A31] text-[#F7F5F0] border-b border-[#1B2A23] overflow-hidden"
    >
      {/* Opacity-only deeper heritage green overlay for scroll shift */}
      <div
        ref={darkShiftRef}
        aria-hidden="true"
        className="absolute inset-0 bg-[#14201A] pointer-events-none"
        style={{ opacity: 0 }}
      />

      <div className="relative z-10 darbaar-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
          {/* Left Column: Editorial Headline & Overview */}
          <div className="lg:col-span-5 min-w-0 space-y-5 sm:space-y-6">
            <Reveal direction="up" duration={0.95}>
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-[#1B2A23] border border-[#344D42] text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.25em] text-[#C4AC79]">
                <Lock className="w-3 h-3 flex-shrink-0" />
                <span>Private Treaty & Off-Market Desk</span>
              </div>
            </Reveal>

            <SplitLines
              as="h2"
              lines={[
                { text: "Access Beyond" },
                { text: "the Ordinary.", className: "italic text-[#C4AC79]" },
              ]}
              className="text-[clamp(2rem,4vw,3.35rem)] font-serif font-normal leading-tight text-white"
            />

            {/* Scrubbed Word-by-Word Fill-In Paragraph */}
            <p
              ref={paragraphRef}
              className="text-xs sm:text-sm text-[#EAE5DC] font-light leading-relaxed max-w-[62ch]"
            >
              {words.map((word, idx) => (
                <React.Fragment key={idx}>
                  <span
                    data-scrub-word=""
                    className="inline-block"
                    style={{ opacity: reducedMotion ? 1 : INITIAL_WORD_OPACITY }}
                  >
                    {word}
                  </span>
                  {idx < words.length - 1 ? " " : ""}
                </React.Fragment>
              ))}
            </p>

            <div ref={ctaWrapRef} className="pt-2">
              <MagneticButton className="w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => openInquiryModal()}
                  className="darbaar-gold-sweep w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center space-x-3 px-6 sm:px-8 py-3.5 text-xs uppercase tracking-[0.2em] sm:tracking-[0.22em] font-medium text-[#111111] bg-[#F7F5F0] hover:bg-white border border-[#A68A55]/60 transition-colors duration-500 shadow-md"
                >
                  <span className="darbaar-text-roll" data-roll="Initiate Private Mandate">
                    <span>Initiate Private Mandate</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#263A31]" />
                </button>
              </MagneticButton>
            </div>

            {/* Legal Notice */}
            <div className="p-4 bg-[#1B2A23]/60 border border-[#344D42] text-[10px] text-[#EAE5DC]/60 font-light leading-relaxed">
              <p>
                <strong className="text-[#C4AC79]">Operational Transparency:</strong> DARBAAR acts strictly as a luxury advisory and private treaty transaction coordinator. DARBAAR does not provide banking, escrow, deposit-taking, or investment management services. Settlement and third-party custody are conducted through licensed trust and escrow institutions.
              </p>
            </div>
          </div>

          {/* Right Column: 4 Key Capabilities */}
          <div className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {services.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={idx} direction="up" delay={idx * 0.08} duration={0.95} className="min-w-0">
                  <div className="h-full min-w-0 bg-[#1B2A23] border border-[#344D42] p-6 hover:border-[#C4AC79] transition-colors duration-500 space-y-3">
                    <div className="w-8 h-8 rounded-full bg-[#263A31] flex items-center justify-center text-[#C4AC79] border border-[#344D42]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-serif font-medium text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#EAE5DC]/70 font-light leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
