"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ensureGsapPlugins, useReducedMotion, scheduleScrollTriggerRefresh } from "@/lib/motion";
import { useDarbaar } from "@/features/context/DarbaarContext";

// Tweakable SmoothScroll constants (Desktop >= 768px + pointer:fine only)
const LENIS_LERP = 0.09;
const LENIS_WHEEL_MULTIPLIER = 0.92;

export function SmoothScroll() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const { specimenAsset, inquiryOpen, searchOpen } = useDarbaar();
  const lenisRef = useRef<Lenis | null>(null);

  useGSAP(
    () => {
      ensureGsapPlugins();

      if (reducedMotion) {
        document.documentElement.classList.remove("lenis", "lenis-smooth");
        const handleLoad = () => scheduleScrollTriggerRefresh(120);
        window.addEventListener("load", handleLoad);
        return () => window.removeEventListener("load", handleLoad);
      }

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (pointer: fine)", () => {
        const lenis = new Lenis({
          lerp: LENIS_LERP,
          smoothWheel: true,
          wheelMultiplier: LENIS_WHEEL_MULTIPLIER,
        });

        lenisRef.current = lenis;
        lenis.on("scroll", ScrollTrigger.update);

        const tick = (time: number) => {
          lenis.raf(time * 1000);
        };

        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const handleLoad = () => scheduleScrollTriggerRefresh(100);
        window.addEventListener("load", handleLoad);

        if (document.fonts?.ready) {
          document.fonts.ready.then(() => scheduleScrollTriggerRefresh(80));
        }

        const onDrawerToggle = (e: Event) => {
          const open = (e as CustomEvent<boolean>).detail;
          if (open) lenis.stop();
          else lenis.start();
        };
        window.addEventListener("darbaar:drawer", onDrawerToggle);

        return () => {
          window.removeEventListener("load", handleLoad);
          window.removeEventListener("darbaar:drawer", onDrawerToggle);
          gsap.ticker.remove(tick);
          lenis.off("scroll", ScrollTrigger.update);
          lenis.destroy();
          lenisRef.current = null;
          document.documentElement.classList.remove("lenis", "lenis-smooth");
        };
      });

      return () => mm.revert();
    },
    { dependencies: [reducedMotion] }
  );

  // Pause background smooth scroll when a full-screen modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (specimenAsset || inquiryOpen || searchOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [specimenAsset, inquiryOpen, searchOpen]);

  // Reset scroll position and refresh ScrollTrigger after route transition completes
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    scheduleScrollTriggerRefresh(450);
  }, [pathname]);

  return null;
}
