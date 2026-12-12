import { getRepoMetadata } from "@/lib/github";
import { getIssueAnalytics } from "@/lib/github-extended";
import { repositoryRoute } from "@/lib/repository-route";

export const GET = repositoryRoute(async (owner, repo) => {
  await getRepoMetadata(owner, repo);
  return getIssueAnalytics(owner, repo);
});
