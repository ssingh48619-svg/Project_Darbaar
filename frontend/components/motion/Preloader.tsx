"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { DarbaarCrest } from "@/components/DarbaarCrest";
import { DARBAAR_EASE, useReducedMotion } from "@/lib/motion";

// Tweakable Preloader constants (total ~1.5s on first visit only)
const PRELOADER_SESSION_KEY = "darbaar_preloader_seen";
const LINE_DRAW_DURATION = 0.75;
const HOLD_DELAY_SEC = 0.35;
const EXIT_DURATION = 0.55;

export function Preloader() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const crestRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || reducedMotion) return;
    // Skip blocking preloader on small mobile viewports to protect mobile LCP/Speed Index
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    try {
      if (sessionStorage.getItem(PRELOADER_SESSION_KEY)) return;
      sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
      setVisible(true);
    } catch {
      return;
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!visible) return;
    const overlay = overlayRef.current;
    const line = lineRef.current;
    const crest = crestRef.current;
    if (!overlay || !line || !crest) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      tl.fromTo(
        crest,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.5, ease: DARBAAR_EASE }
      )
        .fromTo(
          line,
          { scaleX: 0 },
          { scaleX: 1, duration: LINE_DRAW_DURATION, ease: DARBAAR_EASE },
          "-=0.2"
        )
        .to(overlay, {
          yPercent: -100,
          opacity: 0.96,
          duration: EXIT_DURATION,
          delay: HOLD_DELAY_SEC,
          ease: DARBAAR_EASE,
        });
    }, overlayRef);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[80] bg-[#263A31] text-[#F7F5F0] flex flex-col items-center justify-center px-6 pointer-events-none will-change-transform"
    >
      <div ref={crestRef} className="flex flex-col items-center space-y-4">
        <DarbaarCrest className="w-14 h-14 shadow-xl" />
        <span className="text-2xl sm:text-3xl font-serif tracking-[0.28em] uppercase text-[#F7F5F0]">
          DARBAAR
        </span>
        <div className="w-36 h-[1px] bg-[#344D42] overflow-hidden">
          <div
            ref={lineRef}
            className="w-full h-full bg-[#C4AC79] origin-left will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
}
