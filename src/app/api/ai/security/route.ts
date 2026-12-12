import { generateSecurityAnalysis } from "@/lib/ai";
import { securityAnalysisPrompt } from "@/lib/prompts";
import { loadRepository, promptTree } from "@/lib/repository-analysis";
import { repositoryRoute } from "@/lib/repository-route";

export const GET = repositoryRoute(async (owner, repo) => {
  const { metadata, tree, packageJson } = await loadRepository(owner, repo);
  return generateSecurityAnalysis(securityAnalysisPrompt(metadata.fullName, promptTree(tree), packageJson));
}, { requiresAI: true });
