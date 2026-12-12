import { generateCodeQuality } from "@/lib/ai";
import { codeQualityPrompt } from "@/lib/prompts";
import { loadRepository, promptTree } from "@/lib/repository-analysis";
import { repositoryRoute } from "@/lib/repository-route";

export const GET = repositoryRoute(async (owner, repo) => {
  const { metadata, tree, packageJson, readme } = await loadRepository(owner, repo, { readme: true });
  return generateCodeQuality(codeQualityPrompt(metadata.fullName, promptTree(tree), packageJson, readme));
}, { requiresAI: true });
