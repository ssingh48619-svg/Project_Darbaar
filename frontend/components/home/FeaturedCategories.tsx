"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { LuxuryImage } from "@/components/LuxuryImage";
import { HairlineRule, Reveal, SplitLines } from "@/components/motion";
import {
  DARBAAR_APERTURE_DURATION,
  DARBAAR_EASE,
  DARBAAR_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

// Tweakable Featured Categories Motion Constants
const CARD_STAGGER = 0.14;
const CLIP_REVEAL_DURATION = DARBAAR_APERTURE_DURATION;
const IMAGE_SCALE_START = 1.12;
const TRIGGER_START = "top 82%";

export function FeaturedCategories() {
  const gridRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const categories = [
    {
      title: "Fine Art & Miniatures",
      subtitle: "Imperial Indian Court Ateliers & Modernist Works",
      description:
        "Monumental court miniatures, 18th-century Rajput and Mughal masterworks, alongside significant post-war and modern sculptural milestones.",
      image: "/images/museum/mewar-court.jpg",
      link: "/fine-art",
      itemCount: "Indic & Modern Art",
    },
    {
      title: "Rare Timepieces",
      subtitle: "Haute Horlogerie & Historic Complications",
      description:
        "Patek Philippe, F.P. Journe, Audemars Piguet, and historically significant neo-vintage complications preserved in unpolished condition.",
      image: "/images/editorial/watch-mechanical-2.jpg",
      link: "/timepieces",
      itemCount: "Geneva Vault Council",
    },
    {
      title: "Heritage Collectibles",
      subtitle: "Palace Toshakhana Antiquities & Royal Regalia",
      description:
        "Museum-standard wootz steel blades, carved nephrite jade hilts, royal gemstones, and priceless ceremonial relics preserved across centuries.",
      image: "/images/museum/khanjar-dagger.jpg",
      link: "/collectibles",
      itemCount: "Royal Toshakhana",
    },
  ];

  useGSAP(
    () => {
      ensureGsapPlugins();
      const grid = gridRef.current;
      if (!grid) return;

      const mm = gsap.matchMedia();
      const cards = grid.querySelectorAll<HTMLElement>("[data-pillar-card]");
      const frames = grid.querySelectorAll<HTMLElement>("[data-pillar-frame]");
      const imageScales = grid.querySelectorAll<HTMLElement>("[data-pillar-img-scale]");

      if (reducedMotion) {
        gsap.fromTo(
          cards,
          { opacity: 0 },
          {
            opacity: 1,
            duration: DARBAAR_REDUCED_DURATION,
            stagger: 0.08,
            ease: DARBAAR_EASE,
            scrollTrigger: { trigger: grid, start: TRIGGER_START, once: true },
          }
        );
        return;
      }

      // Desktop (>= 768px): Camera Aperture clip-path reveal + inner scale + editorial asymmetric parallax
      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          frames,
          { clipPath: "inset(10% 10% 10% 10%)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: CLIP_REVEAL_DURATION,
            stagger: CARD_STAGGER,
            ease: DARBAAR_EASE,
            clearProps: "clipPath",
            scrollTrigger: { trigger: grid, start: TRIGGER_START, once: true },
          }
        );

        gsap.fromTo(
          imageScales,
          { scale: IMAGE_SCALE_START },
          {
            scale: 1,
            duration: CLIP_REVEAL_DURATION + 0.1,
            stagger: CARD_STAGGER,
            ease: DARBAAR_EASE,
            clearProps: "transform",
            scrollTrigger: { trigger: grid, start: TRIGGER_START, once: true },
          }
        );
      });

      // Staggered vertical velocity drift on desktop columns with fine pointer
      mm.add("(min-width: 1024px) and (pointer: fine)", () => {
        cards.forEach((card, idx) => {
          const offsetY = idx === 1 ? 5 : -5;
          gsap.fromTo(
            card,
            { yPercent: -offsetY },
            {
              yPercent: offsetY,
              ease: "none",
              scrollTrigger: {
                trigger: grid,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2,
              },
            }
          );
        });
      });

      // Mobile (< 768px): simple fade-up instead of clip-path or parallax
      mm.add("(max-width: 767px)", () => {
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: DARBAAR_EASE,
              clearProps: "transform",
              scrollTrigger: { trigger: card, start: "top 88%", once: true },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: gridRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      data-chamber="II"
      className="py-20 sm:py-32 lg:py-36 bg-white border-b border-[#E5E5EA] overflow-x-hidden"
    >
      <div className="darbaar-container">
        {/* Section Header */}
        <div className="mb-12 sm:mb-16 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <Reveal direction="up" duration={0.9}>
                <span className="text-xs uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
                  Curated Fields of Excellence
                </span>
              </Reveal>
              <SplitLines
                as="h2"
                lines={[{ text: "Three Pillars of Enduring Rarity" }]}
                className="text-[clamp(1.85rem,3.6vw,3.15rem)] font-serif text-[#111111] font-normal leading-tight"
              />
            </div>
            <Reveal direction="up" delay={0.12} duration={0.95}>
              <p className="text-xs sm:text-sm text-[#5A5A5A] max-w-[52ch] font-light leading-relaxed">
                Every object we place satisfies strict historical integrity, verifiable provenance, and enduring aesthetic merit.
              </p>
            </Reveal>
          </div>
          <HairlineRule className="w-full h-[1px] bg-[#E5E5EA]" />
        </div>

        {/* 3 Categories Editorial Staggered Grid */}
        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:items-start">
          {categories.map((cat, idx) => (
            <Link
              key={idx}
              href={cat.link}
              data-pillar-card=""
              className={`group relative block min-w-0 bg-[#F7F5F0] border border-[#E5E5EA] overflow-hidden transition-colors duration-500 ${
                idx === 1 ? "lg:mt-8" : ""
              }`}
            >
              {/* Animated Gold Hairline Border Edges on Hover */}
              <span
                aria-hidden="true"
                className="darbaar-hairline-edge-x pointer-events-none absolute top-0 left-0 right-0 h-[1px] bg-[#A68A55] origin-left z-20"
              />
              <span
                aria-hidden="true"
                className="darbaar-hairline-edge-y pointer-events-none absolute top-0 right-0 bottom-0 w-[1px] bg-[#A68A55] origin-top z-20"
              />
              <span
                aria-hidden="true"
                className="darbaar-hairline-edge-x pointer-events-none absolute bottom-0 left-0 right-0 h-[1px] bg-[#A68A55] origin-right z-20"
              />
              <span
                aria-hidden="true"
                className="darbaar-hairline-edge-y pointer-events-none absolute top-0 left-0 bottom-0 w-[1px] bg-[#A68A55] origin-bottom z-20"
              />

              {/* Image Frame (Aperture Reveal + Loupe Target) */}
              <div
                data-pillar-frame=""
                data-cursor="inspect"
                className="relative h-60 sm:h-72 md:h-80 w-full overflow-hidden bg-[#1B2A23]"
              >
                <div
                  data-pillar-img-scale=""
                  className="relative w-full h-full will-change-transform"
                >
                  <LuxuryImage
                    src={cat.image}
                    alt={cat.title}
                    fallbackTitle={cat.title}
                    categoryLabel={cat.subtitle}
                    fill
                    className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15 pointer-events-none"></div>

                <div className="absolute top-4 left-4">
                  <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider bg-white/90 text-[#111111] font-medium backdrop-blur-xs">
                    {cat.itemCount}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-[10px] uppercase tracking-widest text-[#C4AC79] block">
                    {cat.subtitle}
                  </span>
                  <h3 className="text-xl font-serif font-medium mt-1 group-hover:text-[#F7F5F0]">
                    {cat.title}
                  </h3>
                </div>
              </div>

              {/* Description Body */}
              <div className="p-6 space-y-4">
                <p className="text-xs text-[#686868] leading-relaxed font-light">
                  {cat.description}
                </p>

                <div className="darbaar-gold-sweep min-h-[44px] pt-2 pb-1 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-[#263A31] font-medium group-hover:text-[#A68A55] transition-colors duration-500">
                  <span className="darbaar-text-roll" data-roll="Consult Department">
                    <span>Consult Department</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-500" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
