/**
 * BFF: 글 하나의 제작 기록 (FastAPI GET /api/v1/agents/posts/{id}/provenance/ 프록시, 08 문서 3.5절, D-67).
 * 글 페이지는 서버 컴포넌트가 getPostProvenance 로 직접 읽으므로 지금 이 경로를 부르는 화면은 없다. 브라우저 쪽 조회를 위해
 * 다른 BFF 와 같은 계약을 맞춰 둔 것이다. 공개 엔드포인트라 내부 키를 붙이지 않는다.
 * 404 는 사람이 쓴 글이거나 아직 기록이 안 만들어진 글이라 그대로 돌려주고, 화면은 블록을 숨긴다.
 */
import type { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';
import { createErrorResponse } from '@/lib/api/errorHandler';
import { isObjectId } from '@/lib/posts/objectId';

/** 글 하나의 제작 기록 (공개). 사람이 쓴 글은 백엔드 404 를 그대로 돌려준다. ObjectId 형식이 아닌 id 는 400. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isObjectId(id)) return createErrorResponse(400);

  return proxyGet(request, {
    baseUrl: process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL,
    path: `/api/v1/agents/posts/${id}/provenance/`,
    revalidate: API_CONFIG.CACHE.PROVENANCE,
    errorMessage: '제작 기록을 불러오지 못했습니다.',
  });
}
