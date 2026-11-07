/**
 * BFF: 글 하나의 승인된 용어 (FastAPI GET /api/v1/glossary/posts/{id}/ 프록시, 08 문서 2.6절).
 * 글 페이지는 서버 컴포넌트가 getPostGlossary 로 직접 읽으므로 지금 이 경로를 부르는 화면은 없다. 브라우저 쪽 조회와
 * 외부 도구를 위해 다른 BFF 와 같은 계약(/api/* → FastAPI, 5분 캐시)을 맞춰 둔 것이다.
 * FastAPI 로 프록시하는 이유: 용어 사전은 FastAPI 가 소유하고 Post BE 는 바꾸지 않는다.
 */
import type { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';
import { createErrorResponse } from '@/lib/api/errorHandler';
import { isObjectId } from '@/lib/posts/objectId';

/** 글 하나의 승인된 용어 (공개). 사람이 쓴 글은 백엔드 404 를 그대로 돌려준다. ObjectId 형식이 아닌 id 는 400. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isObjectId(id)) return createErrorResponse(400);

  return proxyGet(request, {
    baseUrl: process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL,
    path: `/api/v1/glossary/posts/${id}/`,
    revalidate: API_CONFIG.CACHE.GLOSSARY,
    errorMessage: '용어 목록을 불러오지 못했습니다.',
  });
}
