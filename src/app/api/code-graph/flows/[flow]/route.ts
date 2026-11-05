import type { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';
import { createErrorResponse } from '@/lib/api/errorHandler';
import { isCodeGraphKey } from '@/lib/code-graph/graph';

/** 서비스를 가로지르는 e2e 흐름과 hop 별 요청·응답 스키마 (공개). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ flow: string }> }) {
  const { flow } = await params;
  if (!isCodeGraphKey(flow)) return createErrorResponse(400);

  return proxyGet(request, {
    baseUrl: process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL,
    path: `/api/v1/code-graph/flows/${flow}/`,
    revalidate: API_CONFIG.CACHE.CODE_GRAPH,
    errorMessage: 'e2e 흐름을 불러오지 못했습니다.',
  });
}
