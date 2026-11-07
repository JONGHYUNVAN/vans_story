import type { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';
import { createErrorResponse } from '@/lib/api/errorHandler';
import { isObjectId } from '@/lib/posts/objectId';

/** 글 하나의 승인된 용어 (공개). 사람이 쓴 글은 백엔드 404 를 그대로 돌려준다. */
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
