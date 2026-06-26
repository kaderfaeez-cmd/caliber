<div align="center">

# Caliber

### Make your résumé impossible to ignore.

An AI résumé & job-application optimizer. Paste your résumé and Caliber scores
its ATS compatibility, fixes weak bullet points, surfaces missing keywords, and
writes a tailored cover letter — powered by **Claude Opus 4.8**.

**[▸ Live demo](https://caliber-kappa.vercel.app)** · [Architecture](docs/ARCHITECTURE.md) · [API docs](docs/API.md)

<br />

![Caliber](docs/screenshots/hero.png)

</div>

---

## What it does

| Feature | What you get |
| :--- | :--- |
| **ATS score** | A 0–100 read on how applicant-tracking systems and recruiters will parse your résumé, shown as a live gauge. |
| **Specific findings** | Strengths, warnings, and critical issues — tied to *your* actual content, never generic advice. |
| **Missing keywords** | The skills and terms the target job wants that your résumé doesn't mention. |
| **Bullet rewrites** | Before/after upgrades with active verbs and outcome-focused phrasing (no fabricated metrics). |
| **Tailored cover letter** | A job-matched letter, streamed in live and ready to copy. |

![Workbench](docs/screenshots/workbench.png)

## How it works

A single Next.js app with two server route handlers that call the Claude API —
no database, résumé text is processed in-request and never stored.

- `/api/analyze` returns **structured JSON** (`messages.create`), then coerces it
  into a guaranteed-valid shape so the UI never breaks on model drift.
- `/api/cover-letter` **streams** the letter token-by-token (`messages.stream`).
- The validation, ATS-score coercion, and rate-limiting are **pure functions**
  with full unit coverage.

Full write-up + diagram: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
`@anthropic-ai/sdk` (Claude Opus 4.8) · Vitest · deployed on Vercel.

## Run locally

```bash
npm install

# Connect it to Claude:
cp .env.example .env.local        # then paste your key into .env.local
# ANTHROPIC_API_KEY=sk-ant-...    (get one at console.anthropic.com)

npm run dev        # http://localhost:3000
```

Without a key the UI still runs — the Analyze / Cover-letter buttons return a
friendly "not connected" message instead of a result.

```bash
npm test           # 24 unit tests (validation, score coercion, rate limiting)
npm run build      # production build
```

## Notes

- **Privacy:** résumé text is sent to the Claude API for analysis and is never
  persisted by Caliber.
- **Demo guard:** the public demo is rate-limited to 8 requests per IP per 10
  minutes so it can't be used to burn API budget.

---

<div align="center">
<sub>Built as a portfolio project — real working AI, not a mockup.</sub>
</div>
