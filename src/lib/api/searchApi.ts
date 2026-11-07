/**
 * 서버 컴포넌트에서 FastAPI(SEARCH_API_URL) 공개 API 를 읽는 공용 fetch. 용어 사전·제작 기록이 쓴다 (08 문서 2.8절).
 * BFF(apiProxy)는 브라우저 요청을 위한 것이고, 여기는 서버→서버 조회라 Next fetch 캐시(revalidate)를 직접 쓴다.
 * 모든 실패를 null 로 접는 이유: 부가 정보 때문에 글 본문이 늦거나 안 보이면 안 된다.
 * 빌드 단계에서는 백엔드가 없으므로 부르지 않는다.
 */
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { API_CONFIG } from '@/constants/apiConfig';
import { joinUrl } from '@/lib/api/urlBuilder';

/** 글 페이지가 부가 정보 때문에 늦어지지 않도록 짧게 끊는다 */
const TIMEOUT_MS = 4000;

// next build 의 정적 생성 중에는 FastAPI 가 떠 있지 않다. 부르면 빌드 로그에 경고만 쌓인다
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
