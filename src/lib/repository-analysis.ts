import { generateSummary } from "@/lib/ai";
import { getFileContent, getLanguages, getReadme, getRepoMetadata, getRepoTree } from "@/lib/github";
import { repoSummaryPrompt } from "@/lib/prompts";
import type { RepoMetadata, RepoTreeItem } from "@/types";

export async function loadRepository(
  owner: string,
  repo: string,
  { readme = false, manifest = true, languages = false } = {},
) {
  const metadata = await getRepoMetadata(owner, repo);
  const [tree, readmeText, packageJson, languageBreakdown] = await Promise.all([
    getRepoTree(owner, repo, metadata.defaultBranch),
    readme ? getReadme(owner, repo) : null,
    manifest ? getFileContent(owner, repo, "package.json").catch(() => null) : null,
    languages ? getLanguages(owner, repo) : null,
  ]);
  return { metadata, tree, readme: readmeText, packageJson, languages: languageBreakdown };
}

export function promptTree(tree: RepoTreeItem[], fileLimit = 200) {
  return tree.slice(0, fileLimit).map(item => item.path).join("\n");
}

export async function summarizeRepository(context: {
  metadata: RepoMetadata;
  tree: RepoTreeItem[];
  readme: string | null;
  packageJson: string | null;
}) {
  if (!process.env.GROQ_API_KEY) return null;
  const { metadata, tree, readme, packageJson } = context;
  return generateSummary(repoSummaryPrompt(metadata.fullName, promptTree(tree), readme, packageJson));
}
