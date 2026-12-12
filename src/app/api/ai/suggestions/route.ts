import { generateAISuggestions } from "@/lib/ai";
import { aiSuggestionsPrompt } from "@/lib/prompts";
import { loadRepository, promptTree } from "@/lib/repository-analysis";
import { repositoryRoute } from "@/lib/repository-route";

export const GET = repositoryRoute(async (owner, repo) => {
  const { metadata, tree, packageJson } = await loadRepository(owner, repo);
  return generateAISuggestions(aiSuggestionsPrompt(metadata.fullName, promptTree(tree, 300), packageJson));
}, { requiresAI: true });
