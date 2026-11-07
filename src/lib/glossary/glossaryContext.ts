import { createContext } from 'react';
import type { PostGlossaryItem } from '@/types/glossary';

export type GlossaryMap = ReadonlyMap<string, PostGlossaryItem>;

/**
 * sense_key → 글 페이지 항목. Viewer 가 채우고 glossaryTerm 노드가 읽는다.
 * null 이면 글 페이지 밖이라 useGlossaryTerm 이 표제어 BFF 를 부른다.
 */
export const GlossaryContext = createContext<GlossaryMap | null>(null);
