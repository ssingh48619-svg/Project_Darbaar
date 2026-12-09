"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  DARBAAR_APERTURE_DURATION,
  DARBAAR_EASE,
  DARBAAR_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

const APERTURE_START = "top 82%";
const APERTURE_FROM_CLIP = "inset(10% 10% 10% 10%)";
const APERTURE_TO_CLIP = "inset(0% 0% 0% 0%)";
const APERTURE_INITIAL_SCALE = 1.12;

interface ApertureRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  start?: string;
}

export function ApertureReveal({
  children,
  className = "",
  delay = 0,
  start = APERTURE_START,
}: ApertureRevealProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      ensureGsapPlugins();
      const frame = frameRef.current;
      const inner = innerRef.current;
      if (!frame || !inner) return;

      if (reducedMotion) {
        gsap.fromTo(
          frame,
          { opacity: 0 },
          {
            opacity: 1,
            duration: DARBAAR_REDUCED_DURATION,
            delay,
            ease: DARBAAR_EASE,
            scrollTrigger: { trigger: frame, start, once: true },
          }
        );
        return;
      }

      const mm = gsap.matchMedia();

      // Desktop (>= 768px): Camera aperture clipPath + inner scale settle
      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          frame,
          { clipPath: APERTURE_FROM_CLIP, opacity: 0.4 },
          {
            clipPath: APERTURE_TO_CLIP,
            opacity: 1,
            duration: DARBAAR_APERTURE_DURATION,
            delay,
            ease: DARBAAR_EASE,
            clearProps: "clipPath",
            scrollTrigger: { trigger: frame, start, once: true },
          }
        );

        gsap.fromTo(
          inner,
          { scale: APERTURE_INITIAL_SCALE },
          {
            scale: 1.0,
            duration: DARBAAR_APERTURE_DURATION + 0.1,
            delay,
            ease: DARBAAR_EASE,
            clearProps: "transform",
            scrollTrigger: { trigger: frame, start, once: true },
          }
        );
      });

      // Mobile (< 768px): Clean, fast opacity fade-in
      mm.add("(max-width: 767px)", () => {
        gsap.fromTo(
          frame,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: DARBAAR_EASE,
            clearProps: "transform",
            scrollTrigger: { trigger: frame, start: "top 88%", once: true },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: frameRef, dependencies: [delay, start, reducedMotion] }
  );

  return (
    <div ref={frameRef} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="w-full h-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
