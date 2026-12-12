import { NextRequest } from "next/server";
import { generateImpactAnalysis } from "@/lib/ai";
import { impactAnalysisPrompt } from "@/lib/prompts";
import { loadRepository, promptTree } from "@/lib/repository-analysis";
import { apiError, repositoryRoute } from "@/lib/repository-route";

const impact = repositoryRoute(async (owner, repo, params) => {
  const file = params.get("file")!;
  const { metadata, tree } = await loadRepository(owner, repo, { manifest: false });
  return generateImpactAnalysis(impactAnalysisPrompt(file, promptTree(tree, 300), metadata.fullName));
}, { requiresAI: true });

export function GET(request: NextRequest) {
  const file = request.nextUrl.searchParams.get("file");
  if (!file?.trim() || file.length > 4096) return apiError("Enter a valid file path.", 400);
  return impact(request);
}
