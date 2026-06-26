# Architecture

Caliber is a single Next.js 15 application. The browser talks to two server
route handlers, which call the Claude API. There is no database — résumé text is
processed in-request and never persisted.

## System diagram

```mermaid
flowchart TD
    U[Browser — Workbench UI] -->|POST resume + job| A["/api/analyze\n(Node route)"]
    U -->|POST resume + job| C["/api/cover-letter\n(Node route)"]

    subgraph Server [Next.js server runtime]
        A --> V1[validate + rate-limit\nlib/text, lib/ratelimit]
        C --> V2[validate + rate-limit]
        V1 --> P1[build prompt\nlib/prompts]
        V2 --> P2[build prompt]
        P1 --> M1[Anthropic SDK\nmessages.create]
        P2 --> M2[Anthropic SDK\nmessages.stream]
        M1 --> CO[coerceAnalysis\nlib/analysis]
    end

    M1 -->|Claude Opus 4.8| CL[(Claude API)]
    M2 -->|Claude Opus 4.8| CL

    CO -->|JSON Analysis| U
    M2 -->|text stream| U
```

## Request flows

**Analyze** (`/api/analyze`) — non-streaming, returns structured JSON:

1. Validate + normalize the résumé and optional job text (`lib/text.ts`).
2. Soft per-IP rate limit (`lib/ratelimit.ts`) to protect the public demo.
3. Build a strict JSON-schema system prompt (`lib/prompts.ts`).
4. Call Claude (`claude-opus-4-8`, adaptive thinking).
5. Extract the JSON and **coerce it into a guaranteed-valid `Analysis`**
   (`lib/analysis.ts`) — malformed fields collapse to safe defaults so the UI
   never breaks on model drift.

**Cover letter** (`/api/cover-letter`) — streaming:

1. Same validation + rate limit.
2. `messages.stream(...)` piped into a `ReadableStream`; the client reads it with
   a `ReadableStream` reader and renders tokens live.

## Why this shape

- **All AI logic is server-side.** The API key never reaches the browser.
- **Pure, testable core.** Validation, score coercion, and rate-limiting are
  pure functions in `lib/` with full unit coverage (`lib/__tests__`), so the
  parts that protect correctness and cost don't depend on the network.
- **Resilience over rigidity.** `coerceAnalysis` means a slightly-off model
  response degrades gracefully instead of throwing.

## Folder map

```
app/
  page.tsx                 landing + the Workbench tool
  layout.tsx               fonts, metadata
  globals.css              design tokens (light pro SaaS)
  api/analyze/route.ts     structured ATS analysis
  api/cover-letter/route.ts  streaming cover letter
components/
  Workbench.tsx            orchestration: inputs, tabs, fetch, state
  AnalysisResult.tsx       score + findings + keywords + rewrites
  ScoreRing.tsx            SVG ATS gauge
lib/
  text.ts                  input validation/normalization
  analysis.ts              Analysis type + coerceAnalysis + scoreBand
  prompts.ts               system prompts + message builders
  ratelimit.ts             in-memory fixed-window limiter
  sample.ts                one-click demo content
  __tests__/               vitest unit tests (24 tests)
```
