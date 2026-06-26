"use client";

import { motion, type Variants } from "motion/react";
import { Workbench } from "@/components/Workbench";
import { HeroCanvas } from "@/components/three/HeroCanvas";

const GITHUB_URL = "https://github.com/kaderfaeez-cmd/caliber";

const STEPS = [
  { n: "01", t: "ATS score", d: "A 0–100 read on how applicant-tracking systems and recruiters will parse your résumé." },
  { n: "02", t: "Specific findings", d: "Strengths, warnings, and critical issues — tied to your actual content, never generic advice." },
  { n: "03", t: "Stronger bullets", d: "Before/after rewrites with active verbs and outcome-focused phrasing." },
  { n: "04", t: "Tailored letter", d: "A cover letter matched to the job, streamed live and ready to copy." },
];

const hero: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const heroItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

export default function Home() {
  return (
    <main className="mx-auto max-w-[78rem] px-5 pb-24 md:px-8">
      {/* Header */}
      <header className="relative z-20 flex items-center justify-between py-6">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--color-accent)] font-mono text-sm font-bold text-white">
            C
          </span>
          <span className="text-[1.0625rem] font-semibold tracking-tight">Caliber</span>
        </div>
        <motion.a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="cursor-pointer rounded-lg border border-[var(--color-border-strong)] bg-white px-3.5 py-2 text-[0.8125rem] font-medium text-[var(--color-ink-2)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
        >
          GitHub ↗
        </motion.a>
      </header>

      {/* Hero */}
      <section className="grain relative isolate overflow-hidden pb-6 pt-4 text-center md:pt-8">
        <div aria-hidden className="hero-mesh pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[42rem]" />

        {/* 3D glass ring — a dimensional echo of the ATS score gauge */}
        <div className="relative mx-auto h-[230px] w-full max-w-[520px] md:h-[300px]">
          <HeroCanvas />
        </div>

        <motion.div variants={hero} initial="hidden" animate="show" className="relative -mt-6 md:-mt-10">
          <motion.span
            variants={heroItem}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white/80 px-3.5 py-1.5 text-[0.75rem] font-medium text-[var(--color-muted)] backdrop-blur"
          >
            <span className="block h-1.5 w-1.5 rounded-full bg-[var(--color-strong)]" />
            Powered by Claude Opus 4.8
          </motion.span>
          <motion.h1
            variants={heroItem}
            className="mx-auto mt-6 max-w-[20ch] text-[clamp(2.25rem,5.5vw,4rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--color-ink)]"
          >
            Make your résumé
            <br />
            <span className="shimmer">impossible to ignore.</span>
          </motion.h1>
          <motion.p
            variants={heroItem}
            className="mx-auto mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-[var(--color-muted)]"
          >
            Caliber scores your résumé against applicant-tracking systems, fixes
            weak bullet points, surfaces the keywords you&rsquo;re missing, and
            writes a tailored cover letter — in seconds.
          </motion.p>
        </motion.div>
      </section>

      {/* Tool */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 py-4"
      >
        <Workbench />
      </motion.section>

      {/* How it works */}
      <section className="mt-20">
        <p className="label mb-6 text-center">What you get</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4 }}
              className="card p-5 transition-shadow hover:shadow-[var(--shadow-lift)]"
            >
              <span className="font-mono text-[0.8125rem] font-bold text-[var(--color-accent)]">{s.n}</span>
              <h3 className="mt-3 text-[0.9375rem] font-semibold text-[var(--color-ink)]">{s.t}</h3>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-[var(--color-muted)]">{s.d}</p>
            </motion.div>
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
