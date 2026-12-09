"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { DARBAAR_EASE, useReducedMotion } from "@/lib/motion";

// Tweakable CustomCursor constants
const CURSOR_FOLLOW_DURATION = 0.35;

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "pointer" | "view">("default");

  useEffect(() => {
    if (typeof window === "undefined" || reducedMotion) return;
    const isDesktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!isDesktop) return;

    setEnabled(true);
    const el = cursorRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, "x", { duration: CURSOR_FOLLOW_DURATION, ease: DARBAAR_EASE });
    const yTo = gsap.quickTo(el, "y", { duration: CURSOR_FOLLOW_DURATION, ease: DARBAAR_EASE });

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("[data-cursor='view']")) {
        setMode("view");
      } else if (target.closest("a, button, [role='button'], select")) {
        setMode("pointer");
      } else {
        setMode("default");
      }
    };

    const onLeave = () => gsap.to(el, { opacity: 0, duration: 0.25 });
    const onEnter = () => gsap.to(el, { opacity: 1, duration: 0.25 });

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[70] pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-[width,height,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        mode === "view"
          ? "w-14 h-14 bg-[#263A31]/90 border border-[#C4AC79] text-[#F7F5F0] shadow-lg"
          : mode === "pointer"
          ? "w-9 h-9 bg-[#C4AC79]/15 border border-[#A68A55]"
          : "w-4 h-4 border border-[#A68A55]/85 bg-transparent"
      }`}
    >
      {mode === "view" && (
        <span className="text-[9px] uppercase tracking-[0.22em] font-medium text-[#F7F5F0]">
          View
        </span>
      )}
    </div>
  );
}
