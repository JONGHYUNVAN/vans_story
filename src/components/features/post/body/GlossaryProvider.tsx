/**
 * PostBody 가 글 단위 용어 응답을 GlossaryContext 에 올리는 공급자 (08 문서 D-66).
 * TipTap 의 React 노드 뷰는 포털로 그려지지만 React 트리상 EditorContent 의 자식이라 이 컨텍스트를 받는다.
 * 항목이 없으면 PostBody 가 주석도 공급자도 두지 않아 예전 뷰어와 같다.
 */
'use client';

import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { GlossaryContext } from '@/lib/glossary/glossaryContext';
import type { PostGlossaryItem } from '@/types/glossary';

interface GlossaryProviderProps {
  /** 글 단위 응답의 items. 승인된 것만 들어 있다 */
  items: PostGlossaryItem[];
  children: ReactNode;
}

/** 글 페이지 항목을 sense_key 로 찾을 수 있게 EditorContent 위에 둔다. 노드 뷰는 포털이라 이 컨텍스트를 받는다. */
export default function GlossaryProvider({ items, children }: GlossaryProviderProps) {
  // items 참조가 같으면 Map 도 같아 노드 뷰가 다시 그려지지 않는다. 키는 뜻 키다(D-66, 단어가 아니라 의미로 찾는다)
  const glossary = useMemo(() => new Map(items.map((item) => [item.sense_key, item])), [items]);
  return <GlossaryContext.Provider value={glossary}>{children}</GlossaryContext.Provider>;
}
