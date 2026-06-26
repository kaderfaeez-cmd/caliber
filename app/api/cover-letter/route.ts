import Anthropic from "@anthropic-ai/sdk";
import { validateResume, validateJob } from "@/lib/text";
import { COVER_LETTER_SYSTEM, buildCoverLetterUserMessage } from "@/lib/prompts";
import { rateLimit, clientKey } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;

const LIMIT = 8;
const WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "Caliber isn't connected to Claude yet. Add ANTHROPIC_API_KEY and restart." },
      { status: 503 },
    );
  }

  const rl = rateLimit(`cover:${clientKey(req.headers)}`, LIMIT, WINDOW_MS);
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
  const anthropicStream = client.messages.stream({
    model: "claude-opus-4-8",
    max_tokens: 1500,
    thinking: { type: "adaptive" },
    system: COVER_LETTER_SYSTEM,
    messages: [
      { role: "user", content: buildCoverLetterUserMessage(resume.value, job.value) },
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of anthropicStream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
    cancel() {
      anthropicStream.abort();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
