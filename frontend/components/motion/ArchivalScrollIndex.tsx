"use client";

import React, { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ensureGsapPlugins, useReducedMotion } from "@/lib/motion";

const ROMAN_CHAMBERS = ["I", "II", "III", "IV"] as const;

export function ArchivalScrollIndex() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const [chamberIndex, setChamberIndex] = useState(0);

  useGSAP(
    () => {
      ensureGsapPlugins();
      const fill = fillRef.current;
      if (!fill) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (pointer: fine)", () => {
        setChamberIndex(0);

        if (reducedMotion) {
          gsap.set(fill, { scaleY: 1 });
          return;
        }

        gsap.set(fill, { scaleY: 0, transformOrigin: "top center" });

        const triggers: ScrollTrigger[] = [];

        // Scrub vertical gold line continuously with document scroll
        const progressTween = gsap.to(fill, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
              const chambers = document.querySelectorAll("[data-chamber]");
              if (chambers.length === 0) {
                const idx = Math.min(
                  ROMAN_CHAMBERS.length - 1,
                  Math.floor(self.progress * ROMAN_CHAMBERS.length)
                );
                setChamberIndex(idx);
              }
            },
          },
        });
        if (progressTween.scrollTrigger) {
          triggers.push(progressTween.scrollTrigger);
        }

        // Track explicit exhibition chambers when present
        const chambers = Array.from(
          document.querySelectorAll<HTMLElement>("[data-chamber]")
        );
        chambers.forEach((el, idx) => {
          const clamped = Math.min(idx, ROMAN_CHAMBERS.length - 1);
          const st = ScrollTrigger.create({
            trigger: el,
            start: "top 55%",
            end: "bottom 45%",
            onEnter: () => setChamberIndex(clamped),
            onEnterBack: () => setChamberIndex(clamped),
          });
          triggers.push(st);
        });

        return () => {
          triggers.forEach((st) => st.kill());
        };
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [reducedMotion, pathname] }
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="hidden lg:flex fixed right-3 xl:right-6 top-1/2 -translate-y-1/2 z-30 pointer-events-none flex-col items-center gap-3 select-none"
    >
      {/* Top Roman Numeral Chamber Indicator */}
      <span className="font-mono text-[10px] tracking-[0.22em] text-[#745B2D] dark:text-[#C4AC79] font-medium whitespace-nowrap">
        {ROMAN_CHAMBERS[chamberIndex]} / IV
      </span>

      {/* Fine Vertical Gold Line Track */}
      <div className="relative w-[1px] h-28 bg-[#A68A55]/25 overflow-hidden">
        <div
          ref={fillRef}
          className="w-full h-full bg-gradient-to-b from-[#A68A55] via-[#C4AC79] to-[#A68A55] origin-top will-change-transform"
          style={{ transform: reducedMotion ? "scaleY(1)" : "scaleY(0)" }}
        />
      </div>

      {/* Exhibition Label */}
      <span className="text-[8px] uppercase tracking-[0.3em] text-[#745B2D]/80 dark:text-[#C4AC79]/80 font-mono">
        INDEX
      </span>
    </div>
  );
}
