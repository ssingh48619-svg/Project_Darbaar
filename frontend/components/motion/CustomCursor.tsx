"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DARBAAR_EASE, ensureGsapPlugins, useReducedMotion } from "@/lib/motion";

// Tweakable Collector's Loupe cursor constants
const LOUPE_SIZE_PX = 72;
const CURSOR_FOLLOW_DURATION = 0.32;

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [inspecting, setInspecting] = useState(false);

  useGSAP(
    () => {
      ensureGsapPlugins();
      if (reducedMotion) return;

      const el = cursorRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (hover: hover) and (pointer: fine)", () => {
        gsap.set(el, { opacity: 0, scale: 0.65 });

        const xTo = gsap.quickTo(el, "x", {
          duration: CURSOR_FOLLOW_DURATION,
          ease: DARBAAR_EASE,
        });
        const yTo = gsap.quickTo(el, "y", {
          duration: CURSOR_FOLLOW_DURATION,
          ease: DARBAAR_EASE,
        });

        let active = false;

        const onMove = (e: MouseEvent) => {
          xTo(e.clientX);
          yTo(e.clientY);
          const target = e.target as HTMLElement | null;
          if (!target) return;

          const overArtifact = Boolean(
            target.closest("[data-cursor='inspect'], [data-cursor='view']")
          );

          if (overArtifact !== active) {
            active = overArtifact;
            setInspecting(overArtifact);
            gsap.to(el, {
              opacity: overArtifact ? 1 : 0,
              scale: overArtifact ? 1 : 0.65,
              duration: 0.32,
              ease: DARBAAR_EASE,
              overwrite: "auto",
            });
          }
        };

        const onLeave = () => {
          active = false;
          setInspecting(false);
          gsap.to(el, { opacity: 0, scale: 0.65, duration: 0.2, overwrite: "auto" });
        };

        window.addEventListener("mousemove", onMove, { passive: true });
        document.addEventListener("mouseleave", onLeave);

        return () => {
          window.removeEventListener("mousemove", onMove);
          document.removeEventListener("mouseleave", onLeave);
        };
      });

      return () => mm.revert();
    },
    { dependencies: [reducedMotion] }
  );

  if (reducedMotion) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-inspecting={inspecting ? "true" : "false"}
      style={{
        width: `${LOUPE_SIZE_PX}px`,
        height: `${LOUPE_SIZE_PX}px`,
        opacity: 0,
      }}
      className="fixed top-0 left-0 z-[70] pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full hidden md:flex items-center justify-center backdrop-blur-md bg-[#1B2A23]/45 border border-[#C4AC79]/85 ring-1 ring-[#F7F5F0]/20 shadow-xl will-change-transform"
    >
      <span className="text-[9px] uppercase tracking-[0.26em] font-medium text-[#F7F5F0] select-none">
        INSPECT
      </span>
    </div>
  );
}
