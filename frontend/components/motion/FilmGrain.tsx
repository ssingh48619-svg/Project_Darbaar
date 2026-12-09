"use client";

import React from "react";

// Tweakable FilmGrain constants (static 64x64 archival paper grain tile)
const GRAIN_OPACITY = 0.025;

export function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none darbaar-film-grain"
      style={{ opacity: GRAIN_OPACITY }}
    />
  );
}
