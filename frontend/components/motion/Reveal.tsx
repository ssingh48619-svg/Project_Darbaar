"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  RAVO_DURATION,
  RAVO_EASE,
  RAVO_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

const DEFAULT_DISTANCE_PX = 28;
const DEFAULT_DURATION = 1.05;
const DEFAULT_TRIGGER_START = "top 86%";

interface RevealProps {
  children: React.ReactNode;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
  duration?: number;
  delay?: number;
  triggerOnScroll?: boolean;
  start?: string;
  className?: string;
}

export function Reveal({
  children,
  direction = "up",
  distance = DEFAULT_DISTANCE_PX,
  duration = DEFAULT_DURATION,
  delay = 0,
  triggerOnScroll = true,
  start = DEFAULT_TRIGGER_START,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      ensureGsapPlugins();
      const el = ref.current;
      if (!el) return;

      if (reducedMotion) {
        gsap.fromTo(
          el,
          { opacity: 0 },
          {
            opacity: 1,
            duration: RAVO_REDUCED_DURATION,
            delay,
            ease: RAVO_EASE,
            scrollTrigger: triggerOnScroll
              ? { trigger: el, start, once: true }
              : undefined,
          }
        );
        return;
      }

      const xOffset =
        direction === "left" ? -distance : direction === "right" ? distance : 0;
      const yOffset =
        direction === "up" ? distance : direction === "down" ? -distance : 0;

      gsap.fromTo(
        el,
        { opacity: 0, x: xOffset, y: yOffset },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: duration || RAVO_DURATION,
          delay,
          ease: RAVO_EASE,
          clearProps: "transform",
          scrollTrigger: triggerOnScroll
            ? { trigger: el, start, once: true }
            : undefined,
        }
      );
    },
    { scope: ref, dependencies: [direction, distance, duration, delay, triggerOnScroll, start, reducedMotion] }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
