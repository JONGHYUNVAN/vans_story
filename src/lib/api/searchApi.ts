import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { API_CONFIG } from '@/constants/apiConfig';
import { joinUrl } from '@/lib/api/urlBuilder';

/** 글 페이지가 부가 정보 때문에 늦어지지 않도록 짧게 끊는다 */
const TIMEOUT_MS = 4000;

const isBuildPhase = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;

/**
 * 서버 컴포넌트가 FastAPI(`SEARCH_API_URL`) 공개 API 를 BFF 없이 직접 읽는다.
 * 404·오류·타임아웃은 모두 null 이라 호출하는 화면이 항상 그려진다. 404 는 정상(사람이 쓴 글)이므로 로그를 남기지 않는다.
 */
export async function fetchSearchApi<T>(path: string, revalidate: number): Promise<T | null> {
  if (isBuildPhase) return null;

  const baseUrl = process.env.SEARCH_API_URL || API_CONFIG.ENV_DEFAULTS.SEARCH_API_URL;

  try {
    const response = await fetch(joinUrl(baseUrl, path), {
      headers: API_CONFIG.HEADERS.JSON,
      next: { revalidate },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (response.status === 404) return null;
    if (!response.ok) {
      console.warn(`FastAPI ${path} 응답 ${response.status}`);
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    console.warn(`FastAPI ${path} 조회 실패:`, error);
    return null;
  }
}
