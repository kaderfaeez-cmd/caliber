"use client";

import dynamic from "next/dynamic";

// Lazy chunk — three.js / drei load after first paint, not in the initial bundle.
const RingScene = dynamic(() => import("./RingScene"), { ssr: false });

export function HeroCanvas() {
  return (
    <div className="pointer-events-none absolute inset-0 h-full w-full">
      <RingScene />
    </div>
  );
}
