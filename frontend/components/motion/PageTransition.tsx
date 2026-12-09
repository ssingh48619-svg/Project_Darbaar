"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";

// Tweakable PageTransition constants
const TRANSITION_DURATION = 0.55;
const WIPE_EASE = [0.22, 1, 0.36, 1] as const;

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: WIPE_EASE }}
        className="relative"
      >
        {/* Subtle deep-green panel wipe on route transition */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: TRANSITION_DURATION, ease: WIPE_EASE }}
          className="fixed inset-0 z-[60] bg-[#263A31] origin-top pointer-events-none will-change-transform"
        />
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
