"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";
import { Sparkles } from "lucide-react";
import { scheduleScrollTriggerRefresh } from "@/lib/motion";

interface LuxuryImageProps extends Omit<ImageProps, "onError"> {
  fallbackTitle?: string;
  categoryLabel?: string;
  disableGrading?: boolean;
}

export function LuxuryImage({
  src,
  alt,
  className = "",
  fallbackTitle,
  categoryLabel,
  disableGrading = false,
  ...props
}: LuxuryImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#263A31] to-[#1B2A23] text-white overflow-hidden border border-[#A68A55]/30 ${className}`}
      >
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C4AC79_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-[#C4AC79]/60"></div>
        <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-[#C4AC79]/60"></div>
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-[#C4AC79]/60"></div>
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-[#C4AC79]/60"></div>

        <div className="relative z-10 text-center space-y-2 max-w-xs">
          <div className="w-10 h-10 mx-auto rounded-full bg-[#111111] border border-[#C4AC79]/50 flex items-center justify-center text-[#C4AC79] shadow-inner">
            <Sparkles className="w-5 h-5 text-[#C4AC79]" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C4AC79] font-medium">
            DARBAAR ARCHIVE
          </p>
          <p className="text-sm font-serif text-[#F7F5F0] font-normal leading-snug line-clamp-2">
            {fallbackTitle || alt || "Curated Asset Specimen"}
          </p>
          {categoryLabel && (
            <span className="inline-block text-[9px] uppercase tracking-widest text-[#EAE5DC]/60 pt-1">
              {categoryLabel}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <Image
        src={src}
        alt={alt}
        className={`${disableGrading ? "" : "darbaar-grade-img"} ${className}`}
        onError={() => setHasError(true)}
        onLoad={(e) => {
          scheduleScrollTriggerRefresh();
          if (props.onLoad) props.onLoad(e);
        }}
        {...props}
      />
      {!disableGrading && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#263A31]/12 mix-blend-multiply"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#C4AC79]/8 mix-blend-soft-light"
          />
        </>
      )}
    </>
  );
}
