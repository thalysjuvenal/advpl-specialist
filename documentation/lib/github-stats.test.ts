import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchRepoStats } from './github-stats';

describe('fetchRepoStats', () => {
  beforeEach(() => {
    // A reserva emite um console.warn; silencia para manter a saída do teste limpa.
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lê estrelas e forks da API', async () => {
    const fetchImpl = vi.fn(async (..._args: Parameters<typeof fetch>) => new Response(JSON.stringify({ stargazers_count: 250, forks_count: 51 }), { status: 200 }));
    await expect(fetchRepoStats({ fetchImpl, token: 't' })).resolves.toEqual({ stars: 250, forks: 51, source: 'api' });
    expect(fetchImpl.mock.calls[0][1]?.headers).toMatchObject({ Authorization: 'Bearer t' });
  });

  it('usa a reserva quando a API responde 403', async () => {
    const fetchImpl = async () => new Response('rate limit', { status: 403 });
    await expect(fetchRepoStats({ fetchImpl })).resolves.toEqual({ stars: 201, forks: 40, source: 'fallback' });
  });

  it('usa a reserva quando a rede falha', async () => {
    const fetchImpl = async () => {
      throw new TypeError('fetch failed');
    };
    await expect(fetchRepoStats({ fetchImpl })).resolves.toMatchObject({ source: 'fallback' });
  });

  it('usa a reserva quando os campos não são números', async () => {
    const fetchImpl = async () => new Response(JSON.stringify({ message: 'x' }), { status: 200 });
    await expect(fetchRepoStats({ fetchImpl })).resolves.toMatchObject({ source: 'fallback' });
  });

  it('sem token não envia Authorization', async () => {
    const fetchImpl = vi.fn(async (..._args: Parameters<typeof fetch>) => new Response(JSON.stringify({ stargazers_count: 1, forks_count: 1 })));
    await fetchRepoStats({ fetchImpl, token: '' });
    expect(fetchImpl.mock.calls[0][1]?.headers).not.toHaveProperty('Authorization');
  });
});
