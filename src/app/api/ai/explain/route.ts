import { NextRequest, NextResponse } from "next/server";
import { generateExplanation } from "@/lib/ai";
import { codeExplainPrompt } from "@/lib/prompts";
import { apiError, apiFailure } from "@/lib/repository-route";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as {
    filePath?: unknown;
    code?: unknown;
    repoContext?: unknown;
  } | null;
  const { filePath, code, repoContext } = body ?? {};
  if (typeof filePath !== "string" || !filePath || typeof code !== "string" || !code) {
    return apiError("Missing filePath or code", 400);
  }
  if (!process.env.GROQ_API_KEY) return apiError("AI explanations are not configured.", 503);

  try {
    const prompt = codeExplainPrompt(filePath, code, typeof repoContext === "string" ? repoContext : "");
    const explanation = await generateExplanation(prompt, request.signal);
    return NextResponse.json({ success: true, data: explanation });
  } catch (error) {
    return apiFailure(error);
  }
}
