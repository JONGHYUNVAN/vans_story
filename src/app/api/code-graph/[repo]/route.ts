import type { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';
import { createErrorResponse } from '@/lib/api/errorHandler';
import { isCodeGraphKey } from '@/lib/code-graph/graph';

/** 저장소 하나의 파일 그래프와 진단 (공개). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ repo: string }> }) {
  const { repo } = await params;
  if (!isCodeGraphKey(repo)) return createErrorResponse(400);

  return proxyGet(request, {
    baseUrl: process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL,
    path: `/api/v1/code-graph/${repo}/`,
    revalidate: API_CONFIG.CACHE.CODE_GRAPH,
    errorMessage: '코드 그래프를 불러오지 못했습니다.',
  });
}
