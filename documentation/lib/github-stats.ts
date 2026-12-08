export interface RepoStats {
  stars: number;
  forks: number;
  source: 'api' | 'fallback';
}

// Valores usados quando a API do GitHub não responde (limite de taxa, rede, campos inválidos).
export const FALLBACK_REPO_STATS = { stars: 201, forks: 40 } as const;

const REPO_API_URL = 'https://api.github.com/repos/thalysjuvenal/advpl-specialist';
const DEFAULT_TIMEOUT_MS = 5000;

interface FetchRepoStatsOptions {
  fetchImpl?: typeof fetch;
  token?: string;
  timeoutMs?: number;
}

function fallback(reason: unknown): RepoStats {
  console.warn('[github-stats] usando a reserva de estrelas:', reason);
  return { stars: FALLBACK_REPO_STATS.stars, forks: FALLBACK_REPO_STATS.forks, source: 'fallback' };
}

// Busca estrelas e forks na API do GitHub. Nunca lança: em qualquer falha devolve a reserva.
export async function fetchRepoStats(opts: FetchRepoStatsOptions = {}): Promise<RepoStats> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const token = opts.token ?? process.env.GITHUB_TOKEN;
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetchImpl(REPO_API_URL, {
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      return fallback(`status HTTP ${response.status}`);
    }

    const body: unknown = await response.json();
    const data = (body ?? {}) as { stargazers_count?: unknown; forks_count?: unknown };
    if (typeof data.stargazers_count !== 'number' || typeof data.forks_count !== 'number') {
      return fallback('campos de estrelas ou forks ausentes');
    }

    return { stars: data.stargazers_count, forks: data.forks_count, source: 'api' };
  } catch (error) {
    return fallback(error);
  }
}

let cached: Promise<RepoStats> | undefined;

// Memoiza a consulta no processo, para o build fazer uma única chamada à API.
export function getRepoStats(): Promise<RepoStats> {
  cached ??= fetchRepoStats();
  return cached;
}
