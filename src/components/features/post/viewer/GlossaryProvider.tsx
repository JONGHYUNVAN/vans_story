'use client';

import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { GlossaryContext } from '@/lib/glossary/glossaryContext';
import type { PostGlossaryItem } from '@/types/glossary';

interface GlossaryProviderProps {
  items: PostGlossaryItem[];
  children: ReactNode;
}

/** 글 페이지 항목을 sense_key 로 찾을 수 있게 EditorContent 위에 둔다. 노드 뷰는 포털이라 이 컨텍스트를 받는다. */
export default function GlossaryProvider({ items, children }: GlossaryProviderProps) {
  const glossary = useMemo(() => new Map(items.map((item) => [item.sense_key, item])), [items]);
  return <GlossaryContext.Provider value={glossary}>{children}</GlossaryContext.Provider>;
}
