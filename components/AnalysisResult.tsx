"use client";

import { motion, type Variants } from "motion/react";
import type { Analysis, Severity } from "@/lib/analysis";
import { ScoreRing } from "./ScoreRing";

const SEVERITY: Record<Severity, { dot: string; bg: string; label: string }> = {
  strong: { dot: "var(--color-strong)", bg: "var(--color-strong-soft)", label: "Strength" },
  warning: { dot: "var(--color-warning)", bg: "var(--color-warning-soft)", label: "Improve" },
  critical: { dot: "var(--color-critical)", bg: "var(--color-critical-soft)", label: "Critical" },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export function AnalysisResult({ analysis }: { analysis: Analysis }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Score + verdict */}
      <motion.div
        variants={item}
        className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left"
      >
        <ScoreRing score={analysis.score} />
        <div>
          <p className="label mb-2">Verdict</p>
          <p className="text-[1.0625rem] leading-relaxed text-[var(--color-ink)]">
            {analysis.summary}
          </p>
        </div>
      </motion.div>

      {/* Missing keywords */}
      {analysis.missingKeywords.length > 0 && (
        <motion.div variants={item}>
          <p className="label mb-3">Missing keywords</p>
          <div className="flex flex-wrap gap-2">
            {analysis.missingKeywords.map((k) => (
              <span
                key={k}
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-1 text-[0.8125rem] text-[var(--color-ink-2)]"
              >
                {k}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Findings */}
      {analysis.findings.length > 0 && (
        <motion.div variants={item}>
          <p className="label mb-3">Findings</p>
          <motion.ul variants={container} className="space-y-2.5">
            {analysis.findings.map((f, i) => {
              const s = SEVERITY[f.severity];
              return (
                <motion.li
                  key={i}
                  variants={item}
                  className="flex gap-3 rounded-xl border border-[var(--color-border)] p-4 transition-shadow hover:shadow-[var(--shadow-card)]"
                >
                  <span className="mt-1.5 block h-2 w-2 shrink-0 rounded-full" style={{ background: s.dot }} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[0.9375rem] text-[var(--color-ink)]">{f.title}</span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide"
                        style={{ background: s.bg, color: s.dot }}
                      >
                        {s.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--color-muted)]">{f.detail}</p>
                  </div>
                </motion.li>
              );
            })}
          </motion.ul>
        </motion.div>
      )}

      {/* Bullet rewrites */}
      {analysis.rewrites.length > 0 && (
        <motion.div variants={item}>
          <p className="label mb-3">Stronger bullet points</p>
          <motion.div variants={container} className="space-y-3">
            {analysis.rewrites.map((rw, i) => (
              <motion.div
                key={i}
                variants={item}
                className="overflow-hidden rounded-xl border border-[var(--color-border)]"
              >
                <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3">
                  <p className="text-[0.8125rem] leading-relaxed text-[var(--color-faint)] line-through decoration-[var(--color-critical)]/40">
                    {rw.before || "(no metric / weak phrasing)"}
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="text-[0.875rem] leading-relaxed text-[var(--color-ink)]">{rw.after}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
