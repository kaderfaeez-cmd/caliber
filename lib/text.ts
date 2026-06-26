/**
 * Text utilities for résumé input. Pure functions — unit-tested in
 * lib/__tests__/text.test.ts. No I/O, no network.
 */

export const MAX_RESUME_CHARS = 20_000;
export const MAX_JOB_CHARS = 8_000;
export const MIN_RESUME_CHARS = 80;

/** Collapse runaway whitespace while preserving paragraph breaks. */
export function normalizeText(input: string): string {
  return input
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

/** Rough word count — used for the UI meter and ATS heuristics. */
export function wordCount(input: string): number {
  const t = input.trim();
  return t.length === 0 ? 0 : t.split(/\s+/).length;
}

export type ResumeValidation =
  | { ok: true; value: string }
  | { ok: false; error: string };

/** Validate and normalize a pasted résumé before it reaches the model. */
export function validateResume(raw: unknown): ResumeValidation {
  if (typeof raw !== "string") {
    return { ok: false, error: "Résumé must be text." };
  }
  const value = normalizeText(raw);
  if (value.length < MIN_RESUME_CHARS) {
    return {
      ok: false,
      error: "That looks too short — paste your full résumé.",
    };
  }
  if (value.length > MAX_RESUME_CHARS) {
    return {
      ok: false,
      error: `Résumé is too long (${MAX_RESUME_CHARS.toLocaleString()} character max).`,
    };
  }
  return { ok: true, value };
}

/** Optional job description — empty is allowed, oversize is not. */
export function validateJob(raw: unknown): ResumeValidation {
  if (raw == null || raw === "") return { ok: true, value: "" };
  if (typeof raw !== "string") return { ok: false, error: "Job description must be text." };
  const value = normalizeText(raw);
  if (value.length > MAX_JOB_CHARS) {
    return { ok: false, error: "Job description is too long." };
  }
  return { ok: true, value };
}
