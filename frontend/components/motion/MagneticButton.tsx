"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DARBAAR_EASE, ensureGsapPlugins, useReducedMotion } from "@/lib/motion";

// Tweakable MagneticButton constants (Desktop hover-capable pointer >= 768px only)
const MAX_PULL_PX = 6;
const PULL_STRENGTH = 0.22;
const RETURN_DURATION = 0.85;

interface MagneticButtonProps {
  children: React.ReactNode;
  maxPull?: number;
  strength?: number;
  className?: string;
}

export function MagneticButton({
  children,
  maxPull = MAX_PULL_PX,
  strength = PULL_STRENGTH,
  className = "inline-block",
}: MagneticButtonProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      ensureGsapPlugins();
      const el = wrapRef.current;
      if (!el || reducedMotion) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (hover: hover) and (pointer: fine)", () => {
        const handleMove = (e: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const relX = (e.clientX - (rect.left + rect.width / 2)) * strength;
          const relY = (e.clientY - (rect.top + rect.height / 2)) * strength;

          const clampedX = Math.max(-maxPull, Math.min(maxPull, relX));
          const clampedY = Math.max(-maxPull, Math.min(maxPull, relY));

          gsap.to(el, {
            x: clampedX,
            y: clampedY,
            duration: 0.42,
            ease: DARBAAR_EASE,
            overwrite: "auto",
          });
        };

        const handleLeave = () => {
          gsap.to(el, {
            x: 0,
            y: 0,
            duration: RETURN_DURATION,
            ease: DARBAAR_EASE,
            overwrite: "auto",
          });
        };

        el.addEventListener("mousemove", handleMove);
        el.addEventListener("mouseleave", handleLeave);

        return () => {
          el.removeEventListener("mousemove", handleMove);
          el.removeEventListener("mouseleave", handleLeave);
          gsap.killTweensOf(el);
        };
      });

      return () => mm.revert();
    },
    { scope: wrapRef, dependencies: [maxPull, strength, reducedMotion] }
  );

  return (
    <div ref={wrapRef} className={className}>
      {children}
    </div>
  );
}
