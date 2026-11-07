/**
 * BFF: 전역 용어 사전 (FastAPI GET /api/v1/glossary/terms/ 프록시, 08 문서 2.6절). 전역 /glossary 페이지(G-9, 아직 없음)가 쓸 경로다.
 * 쿼리는 q·page·size 만 백엔드 제약 안에서 넘긴다: 임의 쿼리를 그대로 전달하면 백엔드 검증 오류(422)가 BFF 의 500 으로 보인다.
 * FastAPI 로 프록시하는 이유: 용어 사전은 FastAPI 가 소유하고 Post BE 는 바꾸지 않는다. 승인된 표제어·뜻만 온다.
 */
import { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';
import { createErrorResponse } from '@/lib/api/errorHandler';

/** 백엔드 `list_terms` 의 제약과 같다. 여기서 먼저 거르면 400 으로 끝난다 */
const MAX_QUERY_LENGTH = 100;
const MAX_PAGE_SIZE = 200;

function isPositiveInt(value: string, max = Number.MAX_SAFE_INTEGER): boolean {
  return /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= max;
}

/** 전역 용어 사전 (공개). q·page·size 만 백엔드로 넘기고 나머지 쿼리는 버린다. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const page = searchParams.get('page');
  const size = searchParams.get('size');

  if (
    (q !== null && q.length > MAX_QUERY_LENGTH) ||
    (page !== null && !isPositiveInt(page)) ||
    (size !== null && !isPositiveInt(size, MAX_PAGE_SIZE))
  ) {
    return createErrorResponse(400);
  }

  // proxyGet 은 요청의 쿼리를 그대로 넘기므로, 허용된 셋만 남긴 URL 로 새 요청을 만든다
  const forwarded = new URL(request.url);
  forwarded.search = '';
  if (q) forwarded.searchParams.set('q', q);
  if (page) forwarded.searchParams.set('page', page);
  if (size) forwarded.searchParams.set('size', size);

  return proxyGet(new NextRequest(forwarded), {
    baseUrl: process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL,
    path: '/api/v1/glossary/terms/',
    revalidate: API_CONFIG.CACHE.GLOSSARY,
    errorMessage: '용어 사전을 불러오지 못했습니다.',
  });
}
