import { generateFeatureExtraction } from "@/lib/ai";
import { featureExtractionPrompt } from "@/lib/prompts";
import { loadRepository, promptTree } from "@/lib/repository-analysis";
import { repositoryRoute } from "@/lib/repository-route";

export const GET = repositoryRoute(async (owner, repo) => {
  const { metadata, tree, packageJson } = await loadRepository(owner, repo);
  return generateFeatureExtraction(featureExtractionPrompt(metadata.fullName, promptTree(tree, 300), packageJson));
}, { requiresAI: true });
