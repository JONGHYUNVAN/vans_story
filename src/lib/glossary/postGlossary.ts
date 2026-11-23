/**
 * 글 페이지 서버 컴포넌트(PostArticle)가 글의 승인된 용어를 FastAPI 에서 직접 읽는 함수 (08 문서 2.6절·2.8절).
 * BFF 를 거치지 않는 이유: 서버에서 서버로 가는 조회라 브라우저 경유가 없고, Next fetch 캐시(5분)를 바로 쓴다.
 * 실패는 전부 null 이라 글 본문 렌더를 막지 않는다. Post BE(NestJS)는 바꾸지 않는다: 용어는 FastAPI 가 소유한다.
 */
import { API_CONFIG } from '@/constants/apiConfig';
import { fetchSearchApi } from '@/lib/api/searchApi';
import type { PostGlossaryPublic } from '@/types/glossary';

/** 글의 승인된 용어. 사람이 쓴 글(404)과 오류는 null, 승인된 항목이 아직 없으면 items 가 [] 다. */
export function getPostGlossary(postId: string): Promise<PostGlossaryPublic | null> {
  return fetchSearchApi<PostGlossaryPublic>(
    `/api/v1/glossary/posts/${encodeURIComponent(postId)}/`,
    API_CONFIG.CACHE.GLOSSARY,
  );
}
