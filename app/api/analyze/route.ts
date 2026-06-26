import Anthropic from "@anthropic-ai/sdk";
import { validateResume, validateJob } from "@/lib/text";
import { coerceAnalysis } from "@/lib/analysis";
import { ANALYZE_SYSTEM, buildAnalyzeUserMessage } from "@/lib/prompts";
import { rateLimit, clientKey } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;

// Soft public-demo guard: 8 analyses per IP per 10 minutes.
const LIMIT = 8;
const WINDOW_MS = 10 * 60 * 1000;

/** Pull the first balanced JSON object out of the model's text. */
function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in model output.");
  }
  return JSON.parse(text.slice(start, end + 1));
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "Caliber isn't connected to Claude yet. Add ANTHROPIC_API_KEY and restart." },
      { status: 503 },
    );
  }

  const rl = rateLimit(`analyze:${clientKey(req.headers)}`, LIMIT, WINDOW_MS);
  if (!rl.allowed) {
    return Response.json(
      { error: `Demo limit reached. Try again in ${Math.ceil(rl.resetInMs / 60000)} min.` },
      { status: 429 },
    );
  }

  let body: { resume?: unknown; job?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const resume = validateResume(body.resume);
  if (!resume.ok) return Response.json({ error: resume.error }, { status: 400 });
  const job = validateJob(body.job);
  if (!job.ok) return Response.json({ error: job.error }, { status: 400 });

  const client = new Anthropic();

  try {
    const message = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 3000,
      thinking: { type: "adaptive" },
      system: ANALYZE_SYSTEM,
      messages: [
        { role: "user", content: buildAnalyzeUserMessage(resume.value, job.value) },
      ],
    });

    const text = message.content.find((b) => b.type === "text")?.text ?? "";
    const analysis = coerceAnalysis(extractJson(text));
    return Response.json(analysis);
  } catch (err) {
    console.error("[analyze] error:", err);
    return Response.json(
      { error: "Couldn't analyze that résumé. Please try again." },
      { status: 502 },
    );
  }
}
