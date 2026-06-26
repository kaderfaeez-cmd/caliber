"use client";

import { scoreBand } from "@/lib/analysis";

const BAND_COLOR: Record<string, string> = {
  high: "var(--color-strong)",
  mid: "var(--color-warning)",
  low: "var(--color-critical)",
};

/** Circular ATS-score gauge. Pure SVG; the arc length encodes the score. */
export function ScoreRing({ score }: { score: number }) {
  const band = scoreBand(score);
  const color = BAND_COLOR[band];
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - score / 100);

  return (
    <div className="relative grid h-32 w-32 place-items-center">
      <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90">
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth="9"
        />
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s var(--ease-out)" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span
          className="font-mono text-3xl font-bold tabular-nums"
          style={{ color }}
        >
          {score}
        </span>
        <span className="label !text-[0.5625rem]">ATS score</span>
      </div>
    </div>
  );
}
