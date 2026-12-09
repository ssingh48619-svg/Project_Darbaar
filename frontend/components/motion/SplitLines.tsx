"use client";

import React from "react";
import { SplitText } from "./SplitText";

// Tweakable SplitLines constants
const DEFAULT_LINE_STAGGER = 0.11;
const DEFAULT_LINE_DURATION = 1.25;

interface SplitLinesProps {
  text?: string;
  lines?: Array<{ text: string; className?: string }>;
  stagger?: number;
  duration?: number;
  delay?: number;
  triggerOnScroll?: boolean;
  start?: string;
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  className?: string;
  lineClassName?: string;
}

export function SplitLines({
  text,
  lines,
  stagger = DEFAULT_LINE_STAGGER,
  duration = DEFAULT_LINE_DURATION,
  delay = 0,
  triggerOnScroll = true,
  start = "top 86%",
  as = "div",
  className = "",
  lineClassName = "",
}: SplitLinesProps) {
  return (
    <SplitText
      text={text}
      lines={lines}
      mode="lines"
      stagger={stagger}
      duration={duration}
      delay={delay}
      triggerOnScroll={triggerOnScroll}
      start={start}
      as={as}
      className={className}
      itemClassName={lineClassName}
    />
  );
}
