import type { NextRequest } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import { proxyGet } from '@/lib/api/apiProxy';

/** 저장소별 최신 코드 그래프 요약 (공개). */
export async function GET(request: NextRequest) {
  return proxyGet(request, {
    baseUrl: process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL,
    path: '/api/v1/code-graph/',
    revalidate: API_CONFIG.CACHE.CODE_GRAPH,
    errorMessage: '코드 그래프 목록을 불러오지 못했습니다.',
  });
}
