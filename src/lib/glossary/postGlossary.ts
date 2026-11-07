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
