import { APIConnectionTimeoutError, APIError } from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";
import { GitHubRequestError } from "@/lib/github";

export function apiError(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ success: false, error: message }, { status, headers });
}

export function apiFailure(error: unknown) {
  if (error instanceof GitHubRequestError) {
    return apiError(error.message, error.status, error.retryAfter ? { "Retry-After": error.retryAfter } : undefined);
  }
  if (error instanceof APIConnectionTimeoutError) return apiError("AI analysis took too long. Try again.", 504);
  if (error instanceof APIError) {
    if (error.status === 429) return apiError("The AI service is busy. Try again shortly.", 429);
    return apiError("The AI service could not complete the request.", 502);
  }
  console.error("RepoLens API request failed:", error);
  return apiError("RepoLens could not complete the request.", 500);
}

export function repositoryRoute<T>(
  load: (owner: string, repo: string, params: URLSearchParams) => Promise<T>,
  { requiresAI = false }: { requiresAI?: boolean } = {},
) {
  return async (request: NextRequest) => {
    const params = request.nextUrl.searchParams;
    const owner = params.get("owner");
    const repo = params.get("repo");

    if (!owner || !repo) return apiError("Missing owner or repo parameter", 400);
    if (!/^[a-z\d-]{1,39}$/i.test(owner) || !/^[a-z\d_.-]{1,100}$/i.test(repo) || repo === "." || repo === "..") {
      return apiError("Enter a valid GitHub repository owner and name.", 400);
    }
    if (requiresAI && !process.env.GROQ_API_KEY) return apiError("AI analysis is not configured.", 503);

    try {
      const data = await load(owner.toLowerCase(), repo.toLowerCase(), params);
      return NextResponse.json({ success: true, data });
    } catch (error) {
      return apiFailure(error);
    }
  };
}
