"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Analysis } from "@/lib/analysis";
import { AnalysisResult } from "./AnalysisResult";
import { SAMPLE_RESUME, SAMPLE_JOB } from "@/lib/sample";

type Tab = "analyze" | "cover";
type Phase = "idle" | "loading" | "streaming" | "done" | "error";

const spring = { type: "spring", stiffness: 400, damping: 22 } as const;

export function Workbench() {
  const [resume, setResume] = useState("");
  const [job, setJob] = useState("");
  const [tab, setTab] = useState<Tab>("analyze");

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analyzePhase, setAnalyzePhase] = useState<Phase>("idle");

  const [letter, setLetter] = useState("");
  const [coverPhase, setCoverPhase] = useState<Phase>("idle");

  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  function reset() {
    abortRef.current?.abort();
    setError("");
  }

  async function analyze() {
    reset();
    const controller = new AbortController();
    abortRef.current = controller;
    setTab("analyze");
    setAnalysis(null);
    setAnalyzePhase("loading");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, job }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed.");
      setAnalysis(data as Analysis);
      setAnalyzePhase("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError((err as Error).message);
      setAnalyzePhase("error");
    }
  }

  async function writeCoverLetter() {
    reset();
    const controller = new AbortController();
    abortRef.current = controller;
    setTab("cover");
    setLetter("");
    setCoverPhase("loading");
    try {
      const res = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, job }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Couldn't write the letter.");
      }
      setCoverPhase("streaming");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setLetter((p) => p + decoder.decode(value, { stream: true }));
      }
      setCoverPhase("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError((err as Error).message);
      setCoverPhase("error");
    }
  }

  const busy =
    analyzePhase === "loading" ||
    analyzePhase === "streaming" ||
    coverPhase === "loading" ||
    coverPhase === "streaming";
  const tooShort = resume.trim().length < 80;

  // A key that changes whenever the right-panel content should crossfade.
  const panelKey =
    error
      ? "error"
      : tab === "analyze"
        ? analysis
          ? "analysis"
          : analyzePhase === "loading"
            ? "analyze-loading"
            : "analyze-empty"
        : letter
          ? "cover"
          : coverPhase === "loading"
            ? "cover-loading"
            : "cover-empty";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      {/* ---- Inputs ---- */}
      <div className="card flex flex-col p-6">
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="resume" className="label">Your résumé</label>
          <button
            onClick={() => {
              setResume(SAMPLE_RESUME);
              setJob(SAMPLE_JOB);
            }}
            className="cursor-pointer text-[0.75rem] font-medium text-[var(--color-accent)] transition-colors hover:text-[var(--color-accent-ink)]"
          >
            Load sample
          </button>
        </div>
        <textarea
          id="resume"
          value={resume}
          onChange={(e) => setResume(e.target.value)}
          placeholder="Paste your résumé text here…"
          spellCheck={false}
          className="min-h-[16rem] flex-1 resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] p-4 text-[0.875rem] leading-relaxed text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-faint)] focus:border-[var(--color-accent)] focus:bg-[var(--color-surface-2)]"
        />

        <label htmlFor="job" className="label mb-2 mt-5">
          Target job description{" "}
          <span className="font-normal normal-case text-[var(--color-faint)]">— optional</span>
        </label>
        <textarea
          id="job"
          value={job}
          onChange={(e) => setJob(e.target.value)}
          placeholder="Paste the job posting to tailor the analysis & cover letter…"
          spellCheck={false}
          className="min-h-[7rem] resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] p-4 text-[0.875rem] leading-relaxed text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-faint)] focus:border-[var(--color-accent)] focus:bg-[var(--color-surface-2)]"
        />

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <motion.button
            onClick={analyze}
            disabled={busy || tooShort}
            whileHover={busy || tooShort ? undefined : { scale: 1.02 }}
            whileTap={busy || tooShort ? undefined : { scale: 0.97 }}
            transition={spring}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-5 py-3 text-[0.875rem] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(79,70,229,0.6)] hover:bg-[var(--color-accent-ink)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {analyzePhase === "loading" ? "Analyzing…" : "Analyze résumé"}
          </motion.button>
          <motion.button
            onClick={writeCoverLetter}
            disabled={busy || tooShort}
            whileHover={busy || tooShort ? undefined : { scale: 1.02 }}
            whileTap={busy || tooShort ? undefined : { scale: 0.97 }}
            transition={spring}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-2)] px-5 py-3 text-[0.875rem] font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {coverPhase === "loading" || coverPhase === "streaming" ? "Writing…" : "Write cover letter"}
          </motion.button>
        </div>
        {tooShort && resume.length > 0 && (
          <p className="mt-2 text-[0.75rem] text-[var(--color-faint)]">
            Paste a bit more — that&rsquo;s too short to analyze.
          </p>
        )}
      </div>

      {/* ---- Results ---- */}
      <div className="card flex min-h-[28rem] flex-col p-6">
        <div className="mb-5 inline-flex w-fit gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-1">
          {(["analyze", "cover"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="relative cursor-pointer rounded-md px-3.5 py-1.5 text-[0.8125rem] font-medium transition-colors"
            >
              {tab === t && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-md bg-white/[0.08] shadow-sm"
                  transition={spring}
                />
              )}
              <span
                className={`relative z-10 ${
                  tab === t ? "text-[var(--color-ink)]" : "text-[var(--color-muted)]"
                }`}
              >
                {t === "analyze" ? "Analysis" : "Cover letter"}
              </span>
            </button>
          ))}
        </div>

        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={panelKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              {error ? (
                <div className="rounded-xl border border-[var(--color-critical)]/30 bg-[var(--color-critical-soft)] p-4 text-[0.875rem] text-[var(--color-critical)]">
                  {error}
                </div>
              ) : tab === "analyze" ? (
                analysis ? (
                  <AnalysisResult analysis={analysis} />
                ) : analyzePhase === "loading" ? (
                  <Loading label="Reading your résumé like an ATS would…" />
                ) : (
                  <Empty
                    title="No analysis yet"
                    body="Paste your résumé and hit Analyze. You'll get an ATS score, specific findings, missing keywords, and rewritten bullet points."
                  />
                )
              ) : letter ? (
                <CoverLetterView letter={letter} streaming={coverPhase === "streaming"} />
              ) : coverPhase === "loading" ? (
                <Loading label="Drafting a tailored letter…" />
              ) : (
                <Empty
                  title="No cover letter yet"
                  body="Add a job description for the best results, then hit Write cover letter. It streams in live."
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Loading({ label }: { label: string }) {
  return (
    <div className="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4 text-center">
      <motion.span
        className="block h-7 w-7 rounded-full border-2 border-[var(--color-border-strong)] border-t-[var(--color-accent)]"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}
      />
      <p className="text-[0.875rem] text-[var(--color-muted)]">{label}</p>
    </div>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex h-full min-h-[18rem] flex-col items-center justify-center gap-2 px-6 text-center">
      <p className="text-[0.9375rem] font-semibold text-[var(--color-ink-2)]">{title}</p>
      <p className="max-w-[34ch] text-[0.875rem] leading-relaxed text-[var(--color-faint)]">{body}</p>
    </div>
  );
}

function CoverLetterView({ letter, streaming }: { letter: string; streaming: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <div className="mb-3 flex justify-end">
        <button
          onClick={() => {
            navigator.clipboard?.writeText(letter);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="cursor-pointer rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-[0.75rem] font-medium text-[var(--color-muted)] transition-colors hover:text-[var(--color-ink)]"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <p className="whitespace-pre-wrap text-[0.9375rem] leading-[1.7] text-[var(--color-ink)]">
        {letter}
        {streaming && (
          <motion.span
            className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[2px] bg-[var(--color-accent)]"
            animate={{ opacity: [1, 0.2, 1] }}
            transition={{ repeat: Infinity, duration: 0.9 }}
          />
        )}
      </p>
    </div>
  );
}
