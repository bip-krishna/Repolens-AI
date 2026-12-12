import { NextRequest, NextResponse } from "next/server";
import { generateRepoOverview } from "@/lib/ai";
import { repoOverviewPrompt } from "@/lib/prompts";
import { loadRepository, promptTree, summarizeRepository } from "@/lib/repository-analysis";
import { repositoryRoute } from "@/lib/repository-route";

const overview = repositoryRoute(async (owner, repo) => {
  const { metadata, tree, packageJson, readme } = await loadRepository(owner, repo, { readme: true });
  return generateRepoOverview(repoOverviewPrompt(
    metadata.fullName, promptTree(tree), readme, packageJson, metadata.language || "Unknown",
  ));
}, { requiresAI: true });

const summary = repositoryRoute(async (owner, repo) => {
  if (!process.env.GROQ_API_KEY) return null;
  const context = await loadRepository(owner, repo, { readme: true });
  return summarizeRepository(context);
});

export function GET(request: NextRequest): Promise<NextResponse> {
  return request.nextUrl.searchParams.get("type") === "summary" ? summary(request) : overview(request);
}
