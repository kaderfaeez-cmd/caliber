/**
 * The shape of an ATS analysis and the coercion logic that turns the model's
 * JSON into a guaranteed-valid object. Pure + unit-tested.
 */

export type Severity = "strong" | "warning" | "critical";

export type Finding = {
  title: string;
  detail: string;
  severity: Severity;
};

export type BulletRewrite = {
  before: string;
  after: string;
};

export type Analysis = {
  /** 0–100 ATS compatibility score. */
  score: number;
  /** One-line verdict shown under the score ring. */
  summary: string;
  /** Categorized findings (strengths + issues). */
  findings: Finding[];
  /** Keywords the job wants that the résumé is missing. */
  missingKeywords: string[];
  /** Concrete before/after bullet rewrites. */
  rewrites: BulletRewrite[];
};

export function clampScore(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? n : 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

function asSeverity(v: unknown): Severity {
  return v === "strong" || v === "warning" || v === "critical" ? v : "warning";
}

/**
 * Coerce arbitrary parsed JSON into a valid Analysis. Never throws — missing or
 * malformed fields collapse to safe defaults, so the UI always has something to
 * render even if the model drifts from the schema.
 */
export function coerceAnalysis(raw: unknown): Analysis {
  const o = (raw ?? {}) as Record<string, unknown>;

  const findings: Finding[] = Array.isArray(o.findings)
    ? o.findings
        .map((f) => {
          const r = (f ?? {}) as Record<string, unknown>;
          return {
            title: asString(r.title),
            detail: asString(r.detail),
            severity: asSeverity(r.severity),
          };
        })
        .filter((f) => f.title.length > 0)
        .slice(0, 12)
    : [];

  const rewrites: BulletRewrite[] = Array.isArray(o.rewrites)
    ? o.rewrites
        .map((r) => {
          const x = (r ?? {}) as Record<string, unknown>;
          return { before: asString(x.before), after: asString(x.after) };
        })
        .filter((r) => r.after.length > 0)
        .slice(0, 10)
    : [];

  const missingKeywords: string[] = Array.isArray(o.missingKeywords)
    ? o.missingKeywords
        .map((k) => asString(k))
        .filter((k) => k.length > 0)
        .slice(0, 20)
    : [];

  return {
    score: clampScore(o.score),
    summary: asString(o.summary, "Analysis complete."),
    findings,
    missingKeywords,
    rewrites,
  };
}

/** Map a score to a qualitative band for color + label in the UI. */
export function scoreBand(score: number): "low" | "mid" | "high" {
  if (score >= 80) return "high";
  if (score >= 55) return "mid";
  return "low";
}
