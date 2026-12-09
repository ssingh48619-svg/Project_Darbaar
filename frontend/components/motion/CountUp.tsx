"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { DARBAAR_EASE, ensureGsapPlugins, useReducedMotion } from "@/lib/motion";

// Tweakable CountUp constants
const COUNTUP_DURATION = 1.3;
const COUNTUP_START = "top 92%";

interface CountUpProps {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  decimals?: number;
  className?: string;
}

export function CountUp({
  end,
  prefix = "",
  suffix = "",
  duration = COUNTUP_DURATION,
  decimals = 0,
  className = "",
}: CountUpProps) {
  const elRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<string>(
    decimals > 0 ? end.toFixed(decimals) : String(end)
  );

  useEffect(() => {
    ensureGsapPlugins();
    const el = elRef.current;
    if (!el) return;

    if (reducedMotion) {
      setDisplayValue(decimals > 0 ? end.toFixed(decimals) : String(end));
      return;
    }

    const counter = { val: 0 };
    setDisplayValue(decimals > 0 ? (0).toFixed(decimals) : "0");

    const ctx = gsap.context(() => {
      gsap.to(counter, {
        val: end,
        duration,
        ease: DARBAAR_EASE,
        scrollTrigger: {
          trigger: el,
          start: COUNTUP_START,
          once: true,
        },
        onUpdate: () => {
          setDisplayValue(
            decimals > 0
              ? counter.val.toFixed(decimals)
              : Math.round(counter.val).toString()
          );
        },
      });
    }, elRef);

    return () => ctx.revert();
  }, [end, duration, decimals, reducedMotion]);

  return (
    <span ref={elRef} className={className}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}
