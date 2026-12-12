import type { RepoMetadata, RepoTreeItem, LanguageBreakdown } from "@/types";

const GITHUB_API = "https://api.github.com";
const inFlight = new Map<string, Promise<unknown>>();

export class GitHubRequestError extends Error {
  constructor(message: string, readonly status: number, readonly retryAfter?: string) {
    super(message);
  }
}

interface GitHubRepository {
  owner: { login: string };
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  subscribers_count: number;
  default_branch: string;
  created_at: string;
  updated_at: string;
  topics?: string[];
  license?: { spdx_id?: string } | null;
  homepage: string | null;
  archived: boolean;
  size: number;
  private: boolean;
  visibility?: string;
}

interface GitHubContent {
  content?: string;
  encoding?: string;
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "RepoLens-AI",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export function githubFetch<T>(path: string): Promise<T> {
  const existing = inFlight.get(path);
  if (existing) return existing as Promise<T>;

  const request = readGitHub<T>(path).finally(() => inFlight.delete(path));
  inFlight.set(path, request);
  return request;
}

async function readGitHub<T>(path: string): Promise<T> {
  const signal = AbortSignal.timeout(10_000);
  try {
    const response = await fetch(`${GITHUB_API}${path}`, {
      headers: getHeaders(),
      signal,
      next: { revalidate: 300 },
    });
    if (response.status === 404) {
      throw new GitHubRequestError("GitHub repository or file not found.", 404);
    }
    if (response.status === 409) {
      throw new GitHubRequestError("The GitHub repository has no commits.", 409);
    }
    if (response.status === 410) {
      throw new GitHubRequestError("This GitHub resource is disabled.", 410);
    }
    const remaining = response.headers.get("x-ratelimit-remaining");
    const retryAfter = response.headers.get("retry-after");
    if (response.status === 429 || (response.status === 403 && (remaining === "0" || retryAfter))) {
      const reset = response.headers.get("x-ratelimit-reset");
      const resetDelay = reset && /^\d+$/.test(reset)
        ? String(Math.max(1, Math.ceil(Number(reset) - Date.now() / 1000)))
        : undefined;
      const delay = retryAfter && /^\d+$/.test(retryAfter) ? retryAfter : resetDelay;
      throw new GitHubRequestError("GitHub's request limit was reached. Try again shortly.", 429, delay);
    }
    if (!response.ok) {
      throw new GitHubRequestError("GitHub could not complete the request.", 502);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof GitHubRequestError) throw error;
    if (signal.aborted) throw new GitHubRequestError("GitHub took too long to respond.", 504);
    throw new GitHubRequestError("GitHub could not complete the request.", 502);
  }
}

export async function getRepoMetadata(owner: string, repo: string): Promise<RepoMetadata> {
  const data = await githubFetch<GitHubRepository>(`/repos/${owner}/${repo}`);
  if (data.private || (data.visibility && data.visibility !== "public")) {
    throw new GitHubRequestError("This public GitHub repository could not be found.", 404);
  }
  return {
    owner: data.owner.login,
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    language: data.language,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
    watchers: data.subscribers_count,
    defaultBranch: data.default_branch,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    topics: data.topics || [],
    license: data.license?.spdx_id || null,
    homepage: data.homepage || null,
    isArchived: data.archived,
    size: data.size,
  };
}

export async function getRepoTree(owner: string, repo: string, branch: string): Promise<RepoTreeItem[]> {
  try {
    const data = await githubFetch<{ tree?: RepoTreeItem[] }>(
      `/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`
    );
    return data.tree ?? [];
  } catch (error) {
    if (error instanceof GitHubRequestError && error.status === 409) return [];
    throw error;
  }
}

export async function getFileContent(owner: string, repo: string, path: string): Promise<string> {
  const file = path.split("/").map(encodeURIComponent).join("/");
  const data = await githubFetch<GitHubContent>(`/repos/${owner}/${repo}/contents/${file}`);
  if (data.encoding === "base64" && data.content) {
    return Buffer.from(data.content, "base64").toString("utf-8");
  }
  return data.content || "";
}

export async function getLanguages(owner: string, repo: string): Promise<LanguageBreakdown> {
  return githubFetch<LanguageBreakdown>(`/repos/${owner}/${repo}/languages`);
}

export async function getReadme(owner: string, repo: string): Promise<string | null> {
  try {
    const data = await githubFetch<GitHubContent>(`/repos/${owner}/${repo}/readme`);
    if (data.content && data.encoding === "base64") {
      return Buffer.from(data.content, "base64").toString("utf-8");
    }
    return null;
  } catch {
    return null;
  }
}
