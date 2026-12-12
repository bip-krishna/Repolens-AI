import { buildFileTree, detectFrameworks, computeStats, parsePackageManifest } from "@/lib/parser";
import { loadRepository, summarizeRepository } from "@/lib/repository-analysis";
import { repositoryRoute } from "@/lib/repository-route";
import type { RepoAnalysis } from "@/types";

export const GET = repositoryRoute<RepoAnalysis>(async (owner, repo, params) => {
  const includeSummary = params.get("summary") !== "0" && Boolean(process.env.GROQ_API_KEY);
  const context = await loadRepository(owner, repo, { readme: includeSummary, languages: true });
  const { metadata, tree, languages, packageJson } = context;

  const summary = includeSummary
    ? await summarizeRepository(context).catch(() => null)
    : null;

  return {
    metadata,
    tree: buildFileTree(tree),
    languages: languages ?? {},
    frameworks: detectFrameworks(tree, parsePackageManifest(packageJson)),
    summary,
    stats: computeStats(tree),
  };
});
