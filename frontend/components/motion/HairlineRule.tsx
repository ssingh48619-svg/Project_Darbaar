"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  DARBAAR_EASE,
  DARBAAR_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

const HAIRLINE_DURATION = 1.2;

interface HairlineRuleProps {
  className?: string;
  start?: string;
}

export function HairlineRule({
  className = "w-full h-[1px] bg-[#E5E5EA]",
  start = "top 88%",
}: HairlineRuleProps) {
  const lineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      ensureGsapPlugins();
      const el = lineRef.current;
      if (!el) return;

      if (reducedMotion) {
        gsap.fromTo(
          el,
          { opacity: 0 },
          {
            opacity: 1,
            duration: DARBAAR_REDUCED_DURATION,
            ease: DARBAAR_EASE,
            scrollTrigger: { trigger: el, start, once: true },
          }
        );
        return;
      }

      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: "left center",
          duration: HAIRLINE_DURATION,
          ease: DARBAAR_EASE,
          scrollTrigger: {
            trigger: el,
            start,
            once: true,
          },
        }
      );
    },
    { scope: lineRef, dependencies: [start, reducedMotion] }
  );

  return (
    <div
      ref={lineRef}
      aria-hidden="true"
      className={`${className} origin-left will-change-transform`}
      style={{ transform: reducedMotion ? "none" : "scaleX(0)" }}
    />
  );
}
