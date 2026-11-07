// fetchSearchApi: 서버→FastAPI 조회의 실패 계약(404·오류·예외는 null, 404 는 경고 없음)과 캐시 옵션 전달
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchSearchApi } from '@/lib/api/searchApi';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

let fetchSpy: ReturnType<typeof vi.spyOn>;
let warnSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.stubEnv('SEARCH_API_URL', 'http://search.test/');
  fetchSpy = vi.spyOn(globalThis, 'fetch');
  warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('fetchSearchApi', () => {
  it('베이스 URL 과 경로를 잇고 revalidate 와 타임아웃 signal 을 붙인다', async () => {
    fetchSpy.mockResolvedValue(json({ post_id: 'p1' }));

    const data = await fetchSearchApi<{ post_id: string }>('/api/v1/glossary/posts/p1/', 300);

    expect(data).toEqual({ post_id: 'p1' });
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit & { next?: unknown }];
    expect(url).toBe('http://search.test/api/v1/glossary/posts/p1/');
    expect(init.next).toEqual({ revalidate: 300 });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('404 는 조용히 null 이다 (사람이 쓴 글)', async () => {
    fetchSpy.mockResolvedValue(json({ detail: 'not found' }, 404));

    await expect(fetchSearchApi('/api/v1/glossary/posts/p1/', 300)).resolves.toBeNull();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('그 밖의 실패 응답은 warn 을 남기고 null 이다', async () => {
    fetchSpy.mockResolvedValue(json({ detail: 'boom' }, 500));

    await expect(fetchSearchApi('/api/v1/glossary/posts/p1/', 300)).resolves.toBeNull();
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });

  it('네트워크 오류·타임아웃도 던지지 않고 null 이다', async () => {
    fetchSpy.mockRejectedValue(new DOMException('timeout', 'TimeoutError'));

    await expect(fetchSearchApi('/api/v1/glossary/posts/p1/', 300)).resolves.toBeNull();
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });
});
