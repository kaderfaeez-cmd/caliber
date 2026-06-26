import { describe, it, expect } from "vitest";
import { clampScore, coerceAnalysis, scoreBand } from "../analysis";

describe("clampScore", () => {
  it("rounds and clamps into 0–100", () => {
    expect(clampScore(72.4)).toBe(72);
    expect(clampScore(150)).toBe(100);
    expect(clampScore(-10)).toBe(0);
  });

  it("defaults non-numbers to 0", () => {
    expect(clampScore("nope")).toBe(0);
    expect(clampScore(undefined)).toBe(0);
    expect(clampScore(NaN)).toBe(0);
  });
});

describe("scoreBand", () => {
  it("bands by threshold", () => {
    expect(scoreBand(90)).toBe("high");
    expect(scoreBand(80)).toBe("high");
    expect(scoreBand(60)).toBe("mid");
    expect(scoreBand(40)).toBe("low");
  });
});

describe("coerceAnalysis", () => {
  it("never throws on garbage and returns safe defaults", () => {
    const a = coerceAnalysis(null);
    expect(a.score).toBe(0);
    expect(a.findings).toEqual([]);
    expect(a.rewrites).toEqual([]);
    expect(a.missingKeywords).toEqual([]);
    expect(typeof a.summary).toBe("string");
  });

  it("keeps valid findings and drops malformed ones", () => {
    const a = coerceAnalysis({
      score: 81,
      summary: "Solid.",
      findings: [
        { title: "Quantified impact", detail: "Good metrics.", severity: "strong" },
        { detail: "no title — dropped", severity: "warning" },
        { title: "Weak verbs", detail: "Too passive.", severity: "bogus" },
      ],
    });
    expect(a.score).toBe(81);
    expect(a.findings).toHaveLength(2);
    // invalid severity falls back to "warning"
    expect(a.findings[1].severity).toBe("warning");
  });

  it("filters rewrites without an 'after' and caps the list", () => {
    const rewrites = Array.from({ length: 15 }, (_, i) => ({
      before: `b${i}`,
      after: `a${i}`,
    }));
    rewrites.push({ before: "x", after: "" });
    const a = coerceAnalysis({ rewrites });
    expect(a.rewrites.length).toBeLessThanOrEqual(10);
    expect(a.rewrites.every((r) => r.after.length > 0)).toBe(true);
  });
});
