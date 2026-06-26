"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform, useReducedMotion } from "motion/react";
import { scoreBand } from "@/lib/analysis";

const BAND_COLOR: Record<string, string> = {
  high: "var(--color-strong)",
  mid: "var(--color-warning)",
  low: "var(--color-critical)",
};

/** Circular ATS gauge — the arc draws and the number counts up on mount. */
export function ScoreRing({ score }: { score: number }) {
  const reduce = useReducedMotion();
  const color = BAND_COLOR[scoreBand(score)];
  const r = 52;
  const c = 2 * Math.PI * r;

  const progress = useMotionValue(reduce ? score : 0);
  const offset = useTransform(progress, (v) => c * (1 - v / 100));
  const [display, setDisplay] = useState(reduce ? score : 0);

  useEffect(() => {
    if (reduce) {
      progress.set(score);
      setDisplay(score);
      return;
    }
    const controls = animate(progress, score, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [score, reduce, progress]);

  return (
    <div className="relative grid h-32 w-32 place-items-center">
      <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="var(--color-border)" strokeWidth="9" />
        <motion.circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono text-3xl font-bold tabular-nums" style={{ color }}>
          {display}
        </span>
        <span className="label !text-[0.5625rem]">ATS score</span>
      </div>
    </div>
  );
}
