import { generateComplexityMetrics, generateExecutionFlow } from "@/lib/ai";
import { complexityMetricsPrompt, executionFlowPrompt } from "@/lib/prompts";
import { loadRepository, promptTree } from "@/lib/repository-analysis";
import { repositoryRoute } from "@/lib/repository-route";

export const GET = repositoryRoute(async (owner, repo, params) => {
  const { metadata, tree, packageJson } = await loadRepository(owner, repo);
  const files = promptTree(tree);

  return params.get("type") === "execution-flow"
    ? generateExecutionFlow(executionFlowPrompt(metadata.fullName, files, packageJson))
    : generateComplexityMetrics(complexityMetricsPrompt(metadata.fullName, files, packageJson));
}, { requiresAI: true });
