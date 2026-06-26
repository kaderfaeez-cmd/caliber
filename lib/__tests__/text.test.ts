import { describe, it, expect } from "vitest";
import {
  normalizeText,
  wordCount,
  validateResume,
  validateJob,
  MAX_RESUME_CHARS,
} from "../text";

describe("normalizeText", () => {
  it("collapses runs of spaces and tabs", () => {
    expect(normalizeText("a    b\t\tc")).toBe("a b c");
  });

  it("preserves paragraph breaks but collapses 3+ newlines to 2", () => {
    expect(normalizeText("a\n\n\n\nb")).toBe("a\n\nb");
  });

  it("trims each line and the whole string", () => {
    expect(normalizeText("  hello  \n  world  ")).toBe("hello\nworld");
  });

  it("normalizes CRLF to LF", () => {
    expect(normalizeText("a\r\nb")).toBe("a\nb");
  });
});

describe("wordCount", () => {
  it("counts words separated by any whitespace", () => {
    expect(wordCount("one two   three")).toBe(3);
  });

  it("returns 0 for empty or whitespace-only input", () => {
    expect(wordCount("   ")).toBe(0);
    expect(wordCount("")).toBe(0);
  });
});

describe("validateResume", () => {
  it("rejects non-strings", () => {
    expect(validateResume(42)).toEqual({ ok: false, error: "Résumé must be text." });
  });

  it("rejects too-short input", () => {
    const r = validateResume("too short");
    expect(r.ok).toBe(false);
  });

  it("rejects oversized input", () => {
    const r = validateResume("x".repeat(MAX_RESUME_CHARS + 1));
    expect(r.ok).toBe(false);
  });

  it("accepts and normalizes a valid résumé", () => {
    const raw = "  John Doe  \n\n\n\n" + "Senior engineer. ".repeat(10);
    const r = validateResume(raw);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).not.toContain("\n\n\n");
  });
});

describe("validateJob", () => {
  it("treats empty/undefined as valid empty string", () => {
    expect(validateJob("")).toEqual({ ok: true, value: "" });
    expect(validateJob(undefined)).toEqual({ ok: true, value: "" });
  });

  it("accepts a normal job description", () => {
    const r = validateJob("We need a React engineer.");
    expect(r.ok).toBe(true);
  });
});
