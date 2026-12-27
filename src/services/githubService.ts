import type { GitHubRepoSummary, GitHubStatsData } from '../types/portfolio';

const CACHE_TTL_MS = 1000 * 60 * 120; // 2 hours

interface GitHubUserResponse {
  public_repos: number;
  followers: number;
}

interface GitHubRepoResponse {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  html_url: string;
  updated_at: string;
}

interface GitHubEventResponse {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
}

const EXCLUDED_REPOS = new Set(['register', 'Tejaramidi0118']);

// Verified snapshot from api.github.com/users/Tejaramidi0118 (used only when live API is rate-limited)
export const VERIFIED_GITHUB_SNAPSHOT: GitHubStatsData = {
  username: 'Tejaramidi0118',
  publicRepos: 20,
  totalStars: 0,
  followers: 6,
  topLanguages: [
    { name: 'Python', count: 6, percentage: 38 },
    { name: 'Jupyter Notebook', count: 5, percentage: 31 },
    { name: 'JavaScript', count: 3, percentage: 19 },
    { name: 'Java', count: 2, percentage: 12 },
  ],
  selectedRepos: [
    {
      name: 'Emotion-Aware-Journal-Analysis-System',
      description:
        'Multilingual emotion-aware journal analysis & adaptive workload system with XLM-RoBERTa and pgvector RAG.',
      language: 'Jupyter Notebook',
      stars: 0,
      url: 'https://github.com/Tejaramidi0118/Emotion-Aware-Journal-Analysis-System',
      updatedAt: '2026-08-06T18:33:29Z',
    },
    {
      name: 'physiograph-icu-deterioration',
      description:
        'Physiologically-grounded spatio-temporal graph neural network (GAT + Causal TCN) for ICU deterioration.',
      language: 'Jupyter Notebook',
      stars: 0,
      url: 'https://github.com/Tejaramidi0118/physiograph-icu-deterioration',
      updatedAt: '2026-11-09T16:11:23Z',
    },
    {
      name: 'Sign-Language-Translation',
      description: 'Deep learning-based sign language recognition system using ResNet-18 and computer vision.',
      language: 'Python',
      stars: 0,
      url: 'https://github.com/Tejaramidi0118/Sign-Language-Translation',
      updatedAt: '2026-08-06T18:33:23Z',
    },
    {
      name: 'Real-time-Drone-Delivery-System',
      description: 'Real-time pathfinding and telemetry simulator for multi-stop drone delivery.',
      language: 'Jupyter Notebook',
      stars: 0,
      url: 'https://github.com/Tejaramidi0118/Real-time-Drone-Delivery-System',
      updatedAt: '2025-08-12T19:27:26Z',
    },
    {
      name: 'StratDeck',
      description:
        'Profile-aware dynamic difficulty adjustment with Masked Self-Play PPO and grounded XAI.',
      language: 'Python',
      stars: 0,
      url: 'https://github.com/Tejaramidi0118/StratDeck',
      updatedAt: '2026-11-08T10:02:13Z',
    },
    {
      name: 'monday-bi-agent',
      description:
        'Anti-hallucination Business Intelligence agent with deterministic metric calculation.',
      language: 'JavaScript',
      stars: 0,
      url: 'https://github.com/Tejaramidi0118/monday-bi-agent',
      updatedAt: '2026-08-30T06:41:29Z',
    },
  ],
  recentEvents: [],
  source: 'snapshot',
};

export async function fetchGitHubStats(username: string): Promise<GitHubStatsData> {
  const cacheKey = `tr_github_stats_v2_${username}`;
  try {
    const cachedRaw = localStorage.getItem(cacheKey);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw) as { timestamp: number; data: GitHubStatsData };
      if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return cached.data;
      }
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      ),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=12`),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return VERIFIED_GITHUB_SNAPSHOT;
    }

    const user = (await userRes.json()) as GitHubUserResponse;
    const repos = (await reposRes.json()) as GitHubRepoResponse[];
    const events = eventsRes.ok ? ((await eventsRes.json()) as GitHubEventResponse[]) : [];

    const ownRepos = repos.filter((r) => !r.fork && !EXCLUDED_REPOS.has(r.name));
    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    const langCounts = new Map<string, number>();
    for (const repo of ownRepos) {
      if (repo.language) {
        langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
      }
    }

    const totalLangRepos = Array.from(langCounts.values()).reduce((a, b) => a + b, 0) || 1;
    const topLanguages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / totalLangRepos) * 100),
      }));

    const selectedRepos: GitHubRepoSummary[] = ownRepos.slice(0, 6).map((r) => ({
      name: r.name,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      url: r.html_url,
      updatedAt: r.updated_at,
    }));

    const recentEvents = events.slice(0, 5).map((e) => ({
      id: e.id,
      type: e.type.replace(/Event$/, ''),
      repo: e.repo.name.replace(`${username}/`, ''),
      createdAt: e.created_at,
    }));

    const result: GitHubStatsData = {
      username,
      publicRepos: user.public_repos,
      totalStars,
      followers: user.followers,
      topLanguages,
      selectedRepos,
      recentEvents,
      source: 'live',
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data: result }));
    } catch {
      // Ignore storage errors
    }

    return result;
  } catch {
    return VERIFIED_GITHUB_SNAPSHOT;
  }
}
