import type { ToolItem } from './tools';

function extractGitHubSlug(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'github.com' && parsed.hostname !== 'www.github.com') {
      return null;
    }
    const parts = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/');
    if (parts.length < 2) return null;
    return `${parts[0]}/${parts[1].replace(/\.git$/, '')}`;
  } catch {
    return null;
  }
}

interface GitHubRepoApiResponse {
  stargazers_count?: number;
  forks_count?: number;
  language?: string | null;
  pushed_at?: string;
  license?: { spdx_id?: string | null } | null;
  topics?: string[];
}

export async function enrichGithubRepo(repo: ToolItem): Promise<ToolItem> {
  const slug = extractGitHubSlug(repo.url);
  if (!slug) return repo;

  try {
    const res = await fetch(`https://api.github.com/repos/${slug}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Ravishton-Ecosystem',
      },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(1800),
    });

    if (!res.ok) return repo;

    const data = (await res.json()) as GitHubRepoApiResponse;

    return {
      ...repo,
      stars: typeof data.stargazers_count === 'number' ? data.stargazers_count : repo.stars,
      forks: typeof data.forks_count === 'number' ? data.forks_count : repo.forks,
      language: data.language ?? repo.language,
      updatedAt: data.pushed_at ?? repo.updatedAt,
      license:
        data.license?.spdx_id && data.license.spdx_id !== 'NOASSERTION'
          ? data.license.spdx_id
          : repo.license,
    };
  } catch {
    return repo;
  }
}

export async function enrichGithubRepos(repos: ToolItem[]): Promise<ToolItem[]> {
  return Promise.all(repos.map((repo) => enrichGithubRepo(repo)));
}
