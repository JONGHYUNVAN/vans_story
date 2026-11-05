import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { API_CONFIG } from '@/constants/apiConfig';
import {
  createErrorResponse,
  handleException,
  handleExternalApiError,
} from '@/lib/api/errorHandler';
import { isCodeGraphKey } from '@/lib/code-graph/graph';

const CONTEXT_TIMEOUT_MS = 10_000;

/** CLAUDE.md 갱신·프롬프트 주입용 마크다운 (공개). proxyGet 은 JSON 만 다루므로 직접 부른다. */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ repo: string }> },
) {
  const { repo } = await params;
  if (!isCodeGraphKey(repo)) return createErrorResponse(400);

  const searchApiUrl = process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL;
  try {
    const response = await fetch(`${searchApiUrl}/api/v1/code-graph/${repo}/context/`, {
      next: { revalidate: API_CONFIG.CACHE.CODE_GRAPH },
      signal: AbortSignal.timeout(CONTEXT_TIMEOUT_MS),
    });
    if (!response.ok) {
      return await handleExternalApiError(response, '코드 그래프 요약을 불러오지 못했습니다.');
    }
    return new NextResponse(await response.text(), {
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
  } catch (error) {
    return handleException(error, '코드 그래프 요약을 불러오지 못했습니다.');
  }
}
