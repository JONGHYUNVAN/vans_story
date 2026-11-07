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
