/**
 * BFF: 표제어 하나 (FastAPI GET /api/v1/glossary/headwords/{key}/ 프록시, 08 문서 2.6절).
 * 글 페이지 밖에서 glossaryTerm 노드가 그려질 때 useGlossaryTerm 이 부른다. 글 페이지 자체는 서버 컴포넌트가 직접 읽는다.
 * FastAPI 로 프록시하는 이유: 용어 사전은 FastAPI 가 소유하고 Post BE 는 바꾸지 않으며, 브라우저에 백엔드 주소를 노출하지 않는다.
 * 키 형식만 거르고 승인 여부는 백엔드가 가른다(승인 전 표제어는 404).
 */
import type { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';
import { createErrorResponse } from '@/lib/api/errorHandler';
import { isHeadwordKey } from '@/lib/glossary/keys';

/** 표제어 하나와 승인된 뜻 전부 (공개). 글 페이지 밖에서 glossaryTerm 노드가 키로 뜻을 찾을 때 쓴다. 형식이 틀린 키는 400. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!isHeadwordKey(key)) return createErrorResponse(400);

  return proxyGet(request, {
    baseUrl: process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL,
    path: `/api/v1/glossary/headwords/${encodeURIComponent(key)}/`,
    revalidate: API_CONFIG.CACHE.GLOSSARY,
    errorMessage: '표제어를 불러오지 못했습니다.',
  });
}
