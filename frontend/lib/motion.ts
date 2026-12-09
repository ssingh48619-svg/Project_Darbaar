"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Tweakable global DARBAAR motion constants
export const DARBAAR_EASE = "power3.out";
export const DARBAAR_MASK_EASE = "power4.out";
export const DARBAAR_BEZIER = "cubic-bezier(0.22, 1, 0.36, 1)";
export const DARBAAR_DURATION = 1.1;
export const DARBAAR_APERTURE_DURATION = 1.35;
export const DARBAAR_REDUCED_DURATION = 0.45;

let pluginsRegistered = false;
let refreshTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Registers GSAP plugins idempotently on the client.
 */
export function ensureGsapPlugins() {
  if (typeof window === "undefined" || pluginsRegistered) return;
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  pluginsRegistered = true;
}

/**
 * Synchronous check for prefers-reduced-motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Reactive hook tracking the user's prefers-reduced-motion preference.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);

    const handleChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  return reduced;
}

/**
 * Debounced ScrollTrigger.refresh() safe to call from image onLoad callbacks.
 */
export function scheduleScrollTriggerRefresh(delayMs = 140) {
  if (typeof window === "undefined") return;
  ensureGsapPlugins();
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    ScrollTrigger.refresh();
  }, delayMs);
}
