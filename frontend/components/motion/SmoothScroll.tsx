"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ensureGsapPlugins, useReducedMotion, scheduleScrollTriggerRefresh } from "@/lib/motion";
import { useDarbaar } from "@/features/context/DarbaarContext";

// Tweakable SmoothScroll constants
const LENIS_LERP = 0.08;
const LENIS_WHEEL_MULTIPLIER = 0.9;
const LENIS_TOUCH_MULTIPLIER = 1.0;

export function SmoothScroll() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const { specimenAsset, inquiryOpen, searchOpen } = useDarbaar();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    ensureGsapPlugins();

    // Respect prefers-reduced-motion: disable Lenis smooth scrolling
    if (reducedMotion) {
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      return;
    }

    const lenis = new Lenis({
      lerp: LENIS_LERP,
      smoothWheel: true,
      wheelMultiplier: LENIS_WHEEL_MULTIPLIER,
      touchMultiplier: LENIS_TOUCH_MULTIPLIER,
    });

    lenisRef.current = lenis;

    // Sync Lenis scroll events with GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleLoad = () => scheduleScrollTriggerRefresh(100);
    window.addEventListener("load", handleLoad);

    // Refresh ScrollTrigger once fonts finish loading
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => scheduleScrollTriggerRefresh(80));
    }

    return () => {
      window.removeEventListener("load", handleLoad);
      gsap.ticker.remove(tick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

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

  // Reset scroll position and refresh ScrollTrigger after page transition completes
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    scheduleScrollTriggerRefresh(450);
  }, [pathname]);

  return null;
}
