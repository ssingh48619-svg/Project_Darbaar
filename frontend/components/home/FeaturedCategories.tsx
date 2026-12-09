"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { LuxuryImage } from "@/components/LuxuryImage";
import { Reveal } from "@/components/motion";
import {
  DARBAAR_EASE,
  DARBAAR_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

// Tweakable Featured Categories Motion Constants
const CARD_STAGGER = 0.16;
const CLIP_REVEAL_DURATION = 1.15;
const IMAGE_SCALE_START = 1.2;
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

  useEffect(() => {
    ensureGsapPlugins();
    const grid = gridRef.current;
    if (!grid) return;

    const mm = gsap.matchMedia();
    const cards = grid.querySelectorAll<HTMLElement>("[data-pillar-card]");
    const imageFrames = grid.querySelectorAll<HTMLElement>("[data-pillar-img-scale]");

    if (reducedMotion) {
      const ctx = gsap.context(() => {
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
      }, gridRef);
      return () => ctx.revert();
    }

    // Desktop (hover-capable pointer): clip-path reveal + inner image scale 1.2 -> 1
    mm.add("(min-width: 1024px) and (pointer: fine)", () => {
      gsap.fromTo(
        cards,
        { clipPath: "inset(100% 0% 0% 0%)", opacity: 0 },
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
        imageFrames,
        { scale: IMAGE_SCALE_START },
        {
          scale: 1,
          duration: CLIP_REVEAL_DURATION + 0.15,
          stagger: CARD_STAGGER,
          ease: DARBAAR_EASE,
          clearProps: "transform",
          scrollTrigger: { trigger: grid, start: TRIGGER_START, once: true },
        }
      );
    });

    // Mobile & Tablet / Touch: simple fade-up instead of clip-path
    mm.add("(max-width: 1023px), (pointer: coarse)", () => {
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: DARBAAR_EASE,
            clearProps: "transform",
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          }
        );
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section className="py-20 sm:py-32 lg:py-36 bg-white border-b border-[#E5E5EA] overflow-x-hidden">
      <div className="darbaar-container">
        {/* Section Header */}
        <Reveal direction="up" duration={1.0}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 border-b border-[#E5E5EA] pb-6">
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-[0.25em] text-[#8C7243] font-semibold block">
                Curated Fields of Excellence
              </span>
              <h2 className="text-[clamp(1.85rem,3.6vw,3.15rem)] font-serif text-[#111111] font-normal leading-tight">
                Three Pillars of Enduring Rarity
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5A5A5A] max-w-[52ch] font-light mt-4 md:mt-0 leading-relaxed">
              Every object we place satisfies strict historical integrity, verifiable provenance, and enduring aesthetic merit.
            </p>
          </div>
        </Reveal>

        {/* 3 Categories Grid */}
        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {categories.map((cat, idx) => (
            <Link
              key={idx}
              href={cat.link}
              data-pillar-card=""
              data-cursor="view"
              className="group relative block min-w-0 bg-[#F7F5F0] border border-[#E5E5EA] overflow-hidden transition-colors duration-500"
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

              {/* Image Frame */}
              <div className="relative h-60 sm:h-72 md:h-80 w-full overflow-hidden bg-[#EAE5DC]">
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
                  <span>Consult Department</span>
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
