"use client";

import type { Analysis, Severity } from "@/lib/analysis";
import { ScoreRing } from "./ScoreRing";

const SEVERITY: Record<
  Severity,
  { dot: string; bg: string; label: string }
> = {
  strong: { dot: "var(--color-strong)", bg: "var(--color-strong-soft)", label: "Strength" },
  warning: { dot: "var(--color-warning)", bg: "var(--color-warning-soft)", label: "Improve" },
  critical: { dot: "var(--color-critical)", bg: "var(--color-critical-soft)", label: "Critical" },
};

export function AnalysisResult({ analysis }: { analysis: Analysis }) {
  return (
    <div className="fade-up space-y-8">
      {/* Score + verdict */}
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        <ScoreRing score={analysis.score} />
        <div>
          <p className="label mb-2">Verdict</p>
          <p className="text-[1.0625rem] leading-relaxed text-[var(--color-ink)]">
            {analysis.summary}
          </p>
        </div>
      </div>

      {/* Missing keywords */}
      {analysis.missingKeywords.length > 0 && (
        <div>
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
        </div>
      )}

      {/* Findings */}
      {analysis.findings.length > 0 && (
        <div>
          <p className="label mb-3">Findings</p>
          <ul className="space-y-2.5">
            {analysis.findings.map((f, i) => {
              const s = SEVERITY[f.severity];
              return (
                <li
                  key={i}
                  className="flex gap-3 rounded-xl border border-[var(--color-border)] p-4"
                >
                  <span
                    className="mt-1.5 block h-2 w-2 shrink-0 rounded-full"
                    style={{ background: s.dot }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[0.9375rem] text-[var(--color-ink)]">
                        {f.title}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide"
                        style={{ background: s.bg, color: s.dot }}
                      >
                        {s.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--color-muted)]">
                      {f.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Bullet rewrites */}
      {analysis.rewrites.length > 0 && (
        <div>
          <p className="label mb-3">Stronger bullet points</p>
          <div className="space-y-3">
            {analysis.rewrites.map((r, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3">
                  <p className="text-[0.8125rem] leading-relaxed text-[var(--color-faint)] line-through decoration-[var(--color-critical)]/40">
                    {r.before || "(no metric / weak phrasing)"}
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="text-[0.875rem] leading-relaxed text-[var(--color-ink)]">
                    {r.after}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
