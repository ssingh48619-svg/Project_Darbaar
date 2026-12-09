"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ensureGsapPlugins, useReducedMotion } from "@/lib/motion";

// Tweakable Parallax constants (Desktop pointer:fine >= 768px only)
const DEFAULT_FROM_Y_PERCENT = 0;
const DEFAULT_TO_Y_PERCENT = 12;

interface ParallaxProps {
  children: React.ReactNode;
  fromYPercent?: number;
  toYPercent?: number;
  scrub?: boolean | number;
  start?: string;
  end?: string;
  className?: string;
}

export function Parallax({
  children,
  fromYPercent = DEFAULT_FROM_Y_PERCENT,
  toYPercent = DEFAULT_TO_Y_PERCENT,
  scrub = 1.2,
  start = "top bottom",
  end = "bottom top",
  className = "",
}: ParallaxProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      ensureGsapPlugins();
      const wrapper = wrapperRef.current;
      const inner = innerRef.current;
      if (!wrapper || !inner || reducedMotion) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (pointer: fine)", () => {
        gsap.fromTo(
          inner,
          { yPercent: fromYPercent },
          {
            yPercent: toYPercent,
            ease: "none",
            scrollTrigger: {
              trigger: wrapper,
              start,
              end,
              scrub,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: wrapperRef, dependencies: [fromYPercent, toYPercent, scrub, start, end, reducedMotion] }
  );

  return (
    <div ref={wrapperRef} className={className}>
      <div ref={innerRef} className="w-full h-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
