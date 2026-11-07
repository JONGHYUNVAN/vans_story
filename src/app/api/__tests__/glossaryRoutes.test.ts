// 용어 사전·제작 기록 BFF 4개: 경로 인자·쿼리 검증(400)과 FastAPI 로 넘기는 URL·캐시 옵션
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getPostGlossary } from '@/app/api/glossary/posts/[id]/route';
import { GET as getHeadword } from '@/app/api/glossary/headwords/[key]/route';
import { GET as listTerms } from '@/app/api/glossary/terms/route';
import { GET as getProvenance } from '@/app/api/agents/posts/[id]/provenance/route';

const POST_ID = '6734a1b2c3d4e5f6a7b8c9d0';

function req(url: string) {
  return new NextRequest(`http://localhost:3000${url}`);
}

function params<T extends Record<string, string>>(value: T) {
  return { params: Promise.resolve(value) };
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

type FetchCall = [string, RequestInit & { next?: unknown }];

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

describe('GET /api/glossary/posts/[id]', () => {
  it('ObjectId 를 넣어 trailing slash 경로로 프록시하고 300초 캐시한다', async () => {
    fetchSpy.mockResolvedValue(json({ post_id: POST_ID, items: [] }));

    const res = await getPostGlossary(
      req(`/api/glossary/posts/${POST_ID}`),
      params({ id: POST_ID }),
    );

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ success: true, data: { items: [] } });
    const [url, init] = fetchSpy.mock.calls[0] as FetchCall;
    expect(url).toBe(`http://search.test/api/v1/glossary/posts/${POST_ID}/`);
    expect(init.next).toEqual({ revalidate: 300 });
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('ObjectId 형식이 아니면 400 이고 백엔드를 부르지 않는다', async () => {
    const res = await getPostGlossary(req('/api/glossary/posts/x'), params({ id: '../x' }));

    expect(res.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('사람이 쓴 글의 404 를 그대로 전달한다', async () => {
    fetchSpy.mockResolvedValue(json({ detail: 'not found' }, 404));

    const res = await getPostGlossary(
      req(`/api/glossary/posts/${POST_ID}`),
      params({ id: POST_ID }),
    );

    expect(res.status).toBe(404);
  });
});

describe('GET /api/glossary/headwords/[key]', () => {
  it('키를 URL 인코딩해 프록시한다', async () => {
    fetchSpy.mockResolvedValue(json({ key: '무상태', senses: [] }));

    const res = await getHeadword(req('/api/glossary/headwords/x'), params({ key: '무상태' }));

    expect(res.status).toBe(200);
    expect(fetchSpy.mock.calls[0][0]).toBe(
      `http://search.test/api/v1/glossary/headwords/${encodeURIComponent('무상태')}/`,
    );
  });

  it('경로를 깨는 문자가 든 키는 400', async () => {
    const res = await getHeadword(req('/api/glossary/headwords/x'), params({ key: 'a/b' }));

    expect(res.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('GET /api/glossary/terms', () => {
  it('q·page·size 만 넘기고 다른 쿼리는 버린다', async () => {
    fetchSpy.mockResolvedValue(json({ items: [], total: 0 }));

    const res = await listTerms(req('/api/glossary/terms?q=상태&page=2&size=10&foo=bar'));

    expect(res.status).toBe(200);
    const [url, init] = fetchSpy.mock.calls[0] as FetchCall;
    expect(url).toBe(
      `http://search.test/api/v1/glossary/terms/?q=${encodeURIComponent('상태')}&page=2&size=10`,
    );
    expect(init.next).toEqual({ revalidate: 300 });
  });

  it('쿼리가 없으면 그대로 부른다', async () => {
    fetchSpy.mockResolvedValue(json({ items: [], total: 0 }));

    await listTerms(req('/api/glossary/terms'));

    expect(fetchSpy.mock.calls[0][0]).toBe('http://search.test/api/v1/glossary/terms/');
  });

  it('범위를 벗어난 page·size 는 400', async () => {
    expect((await listTerms(req('/api/glossary/terms?page=0'))).status).toBe(400);
    expect((await listTerms(req('/api/glossary/terms?size=201'))).status).toBe(400);
    expect((await listTerms(req('/api/glossary/terms?size=abc'))).status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('GET /api/agents/posts/[id]/provenance', () => {
  it('ObjectId 를 넣어 프록시하고 300초 캐시한다', async () => {
    fetchSpy.mockResolvedValue(json({ post_id: POST_ID, stages: [] }));

    const res = await getProvenance(
      req(`/api/agents/posts/${POST_ID}/provenance`),
      params({ id: POST_ID }),
    );

    expect(res.status).toBe(200);
    const [url, init] = fetchSpy.mock.calls[0] as FetchCall;
    expect(url).toBe(`http://search.test/api/v1/agents/posts/${POST_ID}/provenance/`);
    expect(init.next).toEqual({ revalidate: 300 });
  });

  it('ObjectId 형식이 아니면 400', async () => {
    const res = await getProvenance(req('/api/agents/posts/x/provenance'), params({ id: 'x' }));

    expect(res.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
