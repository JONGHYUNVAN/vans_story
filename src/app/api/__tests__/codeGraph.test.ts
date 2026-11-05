import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as listGraphs } from '@/app/api/code-graph/route';
import { GET as getGraph } from '@/app/api/code-graph/[repo]/route';
import { GET as getContext } from '@/app/api/code-graph/[repo]/context/route';
import { GET as getFlow } from '@/app/api/code-graph/flows/[flow]/route';

function req(url: string) {
  return new NextRequest(`http://localhost:3000${url}`);
}

function repoParams(repo: string) {
  return { params: Promise.resolve({ repo }) };
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

let fetchSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.stubEnv('SEARCH_API_URL', 'http://search.test');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  fetchSpy = vi.spyOn(globalThis, 'fetch');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('공개 조회 라우트', () => {
  it('목록은 trailing slash 경로로 프록시하고 캐시한다', async () => {
    fetchSpy.mockResolvedValue(json([]));

    const res = await listGraphs(req('/api/code-graph'));

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ success: true, data: [] });
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit & { next?: unknown }];
    expect(url).toBe('http://search.test/api/v1/code-graph/');
    expect(init.next).toEqual({ revalidate: 60 });
  });

  it('상세는 저장소 키를 넣어 부르고 잘못된 키는 부르지 않는다', async () => {
    fetchSpy.mockResolvedValue(json({ repo: 'vans_story' }));

    const ok = await getGraph(req('/api/code-graph/vans_story'), repoParams('vans_story'));
    expect(ok.status).toBe(200);
    expect(fetchSpy.mock.calls[0][0]).toBe('http://search.test/api/v1/code-graph/vans_story/');

    fetchSpy.mockClear();
    const bad = await getGraph(req('/api/code-graph/x'), repoParams('a%2Fb'));
    expect(bad.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('아직 분석 안 한 저장소의 404 를 그대로 전달한다', async () => {
    fetchSpy.mockResolvedValue(json({ error: 'not found' }, 404));

    const res = await getGraph(req('/api/code-graph/vans_story'), repoParams('vans_story'));

    expect(res.status).toBe(404);
  });

  it('context 는 마크다운 본문을 그대로 돌려준다', async () => {
    fetchSpy.mockResolvedValue(new Response('# Code Graph Context', { status: 200 }));

    const res = await getContext(
      req('/api/code-graph/vans_story/context'),
      repoParams('vans_story'),
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/markdown');
    await expect(res.text()).resolves.toBe('# Code Graph Context');
    expect(fetchSpy.mock.calls[0][0]).toBe(
      'http://search.test/api/v1/code-graph/vans_story/context/',
    );
  });

  it('흐름은 키를 검사하고 프록시한다', async () => {
    fetchSpy.mockResolvedValue(json({ flow: 'search' }));

    const ok = await getFlow(req('/api/code-graph/flows/search'), {
      params: Promise.resolve({ flow: 'search' }),
    });
    expect(ok.status).toBe(200);
    expect(fetchSpy.mock.calls[0][0]).toBe('http://search.test/api/v1/code-graph/flows/search/');

    const bad = await getFlow(req('/api/code-graph/flows/x'), {
      params: Promise.resolve({ flow: '../x' }),
    });
    expect(bad.status).toBe(400);
  });
});
