import { NextRequest } from "next/server";
import { streamChat, type ChatMessage } from "@/lib/ai";
import { chatSystemPrompt } from "@/lib/prompts";
import { apiError } from "@/lib/repository-route";

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const { role, content } = value as { role?: unknown; content?: unknown };
  return (role === "user" || role === "assistant") && typeof content === "string";
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as {
    messages?: unknown;
    repoName?: unknown;
    treeStr?: unknown;
    summary?: unknown;
  } | null;
  const { messages, repoName, treeStr, summary } = body ?? {};
  if (!Array.isArray(messages) || !messages.length || !messages.every(isChatMessage)) {
    return apiError("Provide valid chat messages.", 400);
  }
  if (!process.env.GROQ_API_KEY) return apiError("AI chat is not configured.", 503);

  const systemPrompt = chatSystemPrompt(
    typeof repoName === "string" ? repoName.slice(0, 150) : "Unknown",
    typeof treeStr === "string" ? treeStr : "",
    typeof summary === "string" ? summary : "No summary available",
  );

  const cancellation = new AbortController();
  const signal = AbortSignal.any([request.signal, cancellation.signal]);
  const chunks = streamChat(systemPrompt, messages, signal);
  const encoder = new TextEncoder();
  const encode = (event: object) => encoder.encode(`data: ${JSON.stringify(event)}\n\n`);
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const chunk = await chunks.next();
        if (cancellation.signal.aborted) return;
        if (chunk.done) {
          controller.enqueue(encode({ content: "", done: true }));
          controller.close();
          return;
        }
        controller.enqueue(encode({ content: chunk.value, done: false }));
      } catch {
        if (cancellation.signal.aborted) return;
        if (!signal.aborted) controller.enqueue(encode({ error: "AI chat could not complete the request.", done: true }));
        controller.close();
      }
    },
    async cancel() {
      cancellation.abort();
      await chunks.return(undefined);
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}
