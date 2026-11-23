/**
 * 글 페이지의 용어 항목을 뜻 키로 찾는 React 컨텍스트 (08 문서 D-66 "툴팁은 뜻 키 기반").
 * PostBody 가 GlossaryProvider 로 채우고, 본문 안 glossaryTerm 노드 뷰가 useGlossaryTerm 으로 읽는다.
 * 글 단위 응답에 "이 글의 뜻 + 다른 뜻"이 이미 들어 있어 호버마다 요청하지 않는다.
 * 컨텍스트가 없는 곳(글 페이지 밖)에서만 훅이 표제어 BFF 를 부른다.
 */
import { createContext } from 'react';
import type { PostGlossaryItem } from '@/types/glossary';

/** sense_key → 글 페이지 항목. 읽기 전용이라 노드 뷰가 실수로 바꾸지 못한다 */
export type GlossaryMap = ReadonlyMap<string, PostGlossaryItem>;

/**
 * sense_key → 글 페이지 항목. PostBody 가 채우고 glossaryTerm 노드가 읽는다.
 * null 이면 글 페이지 밖이라 useGlossaryTerm 이 표제어 BFF 를 부른다.
 */
export const GlossaryContext = createContext<GlossaryMap | null>(null);
