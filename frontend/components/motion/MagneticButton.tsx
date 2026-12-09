"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { DARBAAR_EASE, useReducedMotion } from "@/lib/motion";

// Tweakable MagneticButton constants
const MAX_PULL_PX = 8;
const PULL_STRENGTH = 0.25;
const RETURN_DURATION = 0.9;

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

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || reducedMotion || typeof window === "undefined") return;

    // Desktop hover-capable fine pointers only
    const isDesktopPointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!isDesktopPointer) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const relY = (e.clientY - (rect.top + rect.height / 2)) * strength;

      const clampedX = Math.max(-maxPull, Math.min(maxPull, relX));
      const clampedY = Math.max(-maxPull, Math.min(maxPull, relY));

      gsap.to(el, {
        x: clampedX,
        y: clampedY,
        duration: 0.45,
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
  }, [maxPull, strength, reducedMotion]);

  return (
    <div ref={wrapRef} className={className}>
      {children}
    </div>
  );
}
