import type { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';
import { createErrorResponse } from '@/lib/api/errorHandler';
import { isHeadwordKey } from '@/lib/glossary/keys';

/** 표제어 하나와 승인된 뜻 전부 (공개). 글 페이지 밖에서 glossaryTerm 노드가 키로 뜻을 찾을 때 쓴다. */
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
