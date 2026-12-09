"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ensureGsapPlugins } from "@/lib/motion";

// Tweakable ScrollProgress constants
const PROGRESS_HEIGHT_PX = 2;

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureGsapPlugins();
    const el = barRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.set(el, { scaleX: 0, transformOrigin: "left center" });
      gsap.to(el, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 pointer-events-none"
      style={{ height: `${PROGRESS_HEIGHT_PX}px` }}
    >
      <div
        ref={barRef}
        className="w-full h-full bg-gradient-to-r from-[#A68A55] via-[#C4AC79] to-[#A68A55] origin-left will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
