import { Workbench } from "@/components/Workbench";

const GITHUB_URL = "https://github.com/kaderfaeez-cmd/caliber";

const STEPS = [
  { n: "01", t: "ATS score", d: "A 0–100 read on how applicant-tracking systems and recruiters will parse your résumé." },
  { n: "02", t: "Specific findings", d: "Strengths, warnings, and critical issues — tied to your actual content, never generic advice." },
  { n: "03", t: "Stronger bullets", d: "Before/after rewrites with active verbs and outcome-focused phrasing." },
  { n: "04", t: "Tailored letter", d: "A cover letter matched to the job, streamed live and ready to copy." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-[78rem] px-5 pb-24 md:px-8">
      {/* Header */}
      <header className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--color-accent)] font-mono text-sm font-bold text-white">
            C
          </span>
          <span className="text-[1.0625rem] font-semibold tracking-tight">Caliber</span>
        </div>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-[var(--color-border-strong)] bg-white px-3.5 py-2 text-[0.8125rem] font-medium text-[var(--color-ink-2)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
        >
          GitHub ↗
        </a>
      </header>

      {/* Hero */}
      <section className="py-10 text-center md:py-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3.5 py-1.5 text-[0.75rem] font-medium text-[var(--color-muted)]">
          <span className="block h-1.5 w-1.5 rounded-full bg-[var(--color-strong)]" />
          Powered by Claude Opus 4.8
        </span>
        <h1 className="mx-auto mt-6 max-w-[20ch] text-[clamp(2.25rem,5.5vw,4rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--color-ink)]">
          Make your résumé
          <br />
          <span className="text-[var(--color-accent)]">impossible to ignore.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-[var(--color-muted)]">
          Caliber scores your résumé against applicant-tracking systems, fixes
          weak bullet points, surfaces the keywords you&rsquo;re missing, and
          writes a tailored cover letter — in seconds.
        </p>
      </section>

      {/* Tool */}
      <section className="py-4">
        <Workbench />
      </section>

      {/* How it works */}
      <section className="mt-20">
        <p className="label mb-6 text-center">What you get</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="card p-5">
              <span className="font-mono text-[0.8125rem] font-bold text-[var(--color-accent)]">
                {s.n}
              </span>
              <h3 className="mt-3 text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                {s.t}
              </h3>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-[var(--color-muted)]">
                {s.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-[var(--color-border)] pt-8 text-[0.8125rem] text-[var(--color-faint)] sm:flex-row">
        <span>Caliber — AI résumé &amp; job-application optimizer.</span>
        <span>Your résumé text is sent to the Claude API for analysis and is never stored.</span>
      </footer>
    </main>
  );
}
