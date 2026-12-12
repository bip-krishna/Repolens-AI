import { generateLearningMode, generateOnboarding } from "@/lib/ai";
import { learningModePrompt, onboardingPrompt } from "@/lib/prompts";
import { loadRepository, promptTree } from "@/lib/repository-analysis";
import { repositoryRoute } from "@/lib/repository-route";

export const GET = repositoryRoute(async (owner, repo, params) => {
  const { metadata, tree, packageJson, readme } = await loadRepository(owner, repo, { readme: true });
  const files = promptTree(tree);

  return params.get("type") === "learning"
    ? generateLearningMode(learningModePrompt(metadata.fullName, files, readme, packageJson))
    : generateOnboarding(onboardingPrompt(metadata.fullName, readme, files, packageJson));
}, { requiresAI: true });
