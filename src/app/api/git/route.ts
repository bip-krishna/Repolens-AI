import { getRepoMetadata } from "@/lib/github";
import { getCommits, getContributors, getBranches, getReleases, getCommitActivity } from "@/lib/github-extended";
import { repositoryRoute } from "@/lib/repository-route";

export const GET = repositoryRoute(async (owner, repo) => {
  const { defaultBranch } = await getRepoMetadata(owner, repo);
  const [commits, contributors, branches, releases, commitActivity] = await Promise.all([
    getCommits(owner, repo, 100),
    getContributors(owner, repo),
    getBranches(owner, repo, defaultBranch),
    getReleases(owner, repo),
    getCommitActivity(owner, repo),
  ]);
  return { commits, contributors, branches, releases, commitActivity };
});
