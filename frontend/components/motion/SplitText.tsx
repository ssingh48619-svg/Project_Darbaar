"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import {
  DARBAAR_EASE,
  DARBAAR_REDUCED_DURATION,
  ensureGsapPlugins,
  useReducedMotion,
} from "@/lib/motion";

// Tweakable SplitText constants
const LINE_STAGGER = 0.12;
const WORD_STAGGER = 0.04;
const SPLIT_DURATION = 1.1;
const SPLIT_Y_PERCENT = 110;

interface SplitTextProps {
  /** Pass plain text (split by words or lines) or explicit lines array */
  text?: string;
  lines?: Array<{ text: string; className?: string }>;
  mode?: "lines" | "words";
  stagger?: number;
  duration?: number;
  delay?: number;
  triggerOnScroll?: boolean;
  start?: string;
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  className?: string;
  itemClassName?: string;
}

export function SplitText({
  text = "",
  lines,
  mode = "lines",
  stagger,
  duration = SPLIT_DURATION,
  delay = 0,
  triggerOnScroll = false,
  start = "top 85%",
  as: Tag = "div",
  className = "",
  itemClassName = "",
}: SplitTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const tokens = useMemo(() => {
    if (lines && lines.length > 0) {
      return lines;
    }
    if (mode === "words") {
      return text
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => ({ text: word, className: "" }));
    }
    return text
      .split("\n")
      .filter(Boolean)
      .map((line) => ({ text: line, className: "" }));
  }, [text, lines, mode]);

  useEffect(() => {
    ensureGsapPlugins();
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll<HTMLElement>("[data-split-item]");
      if (!targets.length) return;

      if (reducedMotion) {
        gsap.fromTo(
          targets,
          { opacity: 0 },
          {
            opacity: 1,
            duration: DARBAAR_REDUCED_DURATION,
            stagger: 0.04,
            delay,
            ease: DARBAAR_EASE,
            scrollTrigger: triggerOnScroll
              ? { trigger: el, start, once: true }
              : undefined,
          }
        );
        return;
      }

      gsap.fromTo(
        targets,
        { yPercent: SPLIT_Y_PERCENT, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration,
          delay,
          stagger: stagger ?? (mode === "lines" ? LINE_STAGGER : WORD_STAGGER),
          ease: DARBAAR_EASE,
          clearProps: "transform",
          scrollTrigger: triggerOnScroll
            ? { trigger: el, start, once: true }
            : undefined,
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [tokens, mode, stagger, duration, delay, triggerOnScroll, start, reducedMotion]);

  return (
    <div ref={containerRef}>
      <Tag className={className}>
        {tokens.map((token, idx) =>
          mode === "words" ? (
            <React.Fragment key={idx}>
              <span className="inline-block overflow-hidden align-bottom">
                <span
                  data-split-item=""
                  className={`inline-block ${token.className || ""} ${itemClassName}`}
                >
                  {token.text}
                </span>
              </span>
              {idx < tokens.length - 1 ? " " : ""}
            </React.Fragment>
          ) : (
            <span key={idx} className="block overflow-hidden">
              <span
                data-split-item=""
                className={`block ${token.className || ""} ${itemClassName}`}
              >
                {token.text}
              </span>
            </span>
          )
        )}
      </Tag>
    </div>
  );
}
