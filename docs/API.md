# API Reference

Two endpoints. Both are `POST`, accept JSON, run on the Node runtime, and
require `ANTHROPIC_API_KEY` to be set on the server. Both are rate-limited to
**8 requests per IP per 10 minutes** (public-demo guard).

Base URL: your deployment origin (e.g. `https://caliber-xxxx.vercel.app`).

---

## `POST /api/analyze`

Scores a résumé and returns structured feedback.

### Request body

| Field    | Type     | Required | Notes                                            |
| -------- | -------- | -------- | ------------------------------------------------ |
| `resume` | `string` | ✅       | 80–20,000 chars after normalization.             |
| `job`    | `string` | ❌       | Target job posting, ≤ 8,000 chars. Improves results. |

```json
{ "resume": "Jordan Reyes\nFrontend Developer…", "job": "Senior Frontend Engineer…" }
```

### Response `200` — `Analysis`

```json
{
  "score": 64,
  "summary": "Solid experience, but vague bullets and missing keywords hold it back.",
  "findings": [
    { "title": "Quantified impact", "detail": "No metrics anywhere — recruiters can't gauge scale.", "severity": "critical" },
    { "title": "Relevant stack", "detail": "React/TypeScript match the target role well.", "severity": "strong" }
  ],
  "missingKeywords": ["TypeScript", "CI/CD", "design systems", "accessibility"],
  "rewrites": [
    { "before": "Helped improve page performance", "after": "Cut dashboard load time by X% by code-splitting and lazy-loading heavy charts" }
  ]
}
```

`severity` is one of `"strong" | "warning" | "critical"`. `score` is `0–100`.

### Errors

| Status | Meaning                                              |
| ------ | ---------------------------------------------------- |
| `400`  | Missing/short/oversized résumé or oversized job.     |
| `429`  | Rate limit reached. Body includes a retry hint.      |
| `502`  | Upstream model error — safe to retry.                |
| `503`  | Server has no `ANTHROPIC_API_KEY` configured.        |

---

## `POST /api/cover-letter`

Writes a tailored cover letter and **streams** it back as `text/plain`.

### Request body

Same as `/api/analyze` (`resume` required, `job` optional).

### Response `200`

A streamed `text/plain; charset=utf-8` body — consume it as a stream:

```js
const res = await fetch("/api/cover-letter", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ resume, job }),
});
const reader = res.body.getReader();
const decoder = new TextDecoder();
let letter = "";
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  letter += decoder.decode(value, { stream: true });
}
```

### Errors

Same codes as `/api/analyze` (errors are returned as JSON before the stream
starts).
