/**
 * 글 페이지 서버 컴포넌트(PostArticle)가 글의 제작 기록을 FastAPI 에서 직접 읽는 함수 (08 문서 3.5절, D-67).
 * 경로가 /api/v1/agents/ 아래지만 키 없는 공개 엔드포인트다(백엔드가 별도 라우터로 뺐다). 실패는 전부 null 이라
 * "제작 기록" 블록만 빠지고 글은 그려진다. 배포 뒤 첫 정리 스캔 전의 기존 글도 404→null 로 같은 길을 탄다.
 */
import { API_CONFIG } from '@/constants/apiConfig';
import { fetchSearchApi } from '@/lib/api/searchApi';
import type { ProvenancePublic } from '@/types/provenance';

/** 글의 제작 기록. 사람이 쓴 글(404)과 오류는 null 이다. */
export function getPostProvenance(postId: string): Promise<ProvenancePublic | null> {
  return fetchSearchApi<ProvenancePublic>(
    `/api/v1/agents/posts/${encodeURIComponent(postId)}/provenance/`,
    API_CONFIG.CACHE.PROVENANCE,
  );
}
