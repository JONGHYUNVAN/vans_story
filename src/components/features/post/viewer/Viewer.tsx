'use client';

import { useMemo } from 'react';
import type { JSONContent } from '@tiptap/core';
import { EditorContent, useEditor } from '@tiptap/react';
import { EditorExtensions } from '@/components/features/post/editor/EditorExtensions';
import { annotateGlossary } from '@/lib/glossary/annotate';
import type { PostGlossaryItem, PostGlossaryPublic } from '@/types/glossary';
import GlossaryProvider from './GlossaryProvider';
import { GlossaryTerm } from './GlossaryTerm';

/** 뷰어 전용 확장. glossaryTerm 은 읽기 화면에서 끼워 넣는 노드라 에디터 목록에는 넣지 않는다 */
const VIEWER_EXTENSIONS = [...EditorExtensions, GlossaryTerm];

interface ViewerProps {
  content: string | object;
  /** 글의 승인된 용어. 없거나 비면 본문을 그대로 그린다 */
  glossary?: PostGlossaryPublic | null;
}

// content가 문자열이면 JSON 파싱 시도, 객체면 그대로 사용
function parseContent(content: string | object): string | object {
  if (typeof content !== 'string') return content;
  try {
    return JSON.parse(content);
  } catch {
    return content; // 파싱 실패 시 원본 문자열 사용
  }
}

/** 주석이 어떤 이유로든 실패하면 원문을 그대로 보여준다. 용어 때문에 글이 안 보이면 안 된다 */
function annotateSafely(content: string | object, items: PostGlossaryItem[] | undefined) {
  if (!items?.length || typeof content !== 'object' || content === null) return content;
  try {
    return annotateGlossary(content as JSONContent, items).content;
  } catch (error) {
    console.warn('용어 주석 실패, 원문을 그대로 보여준다:', error);
    return content;
  }
}

export function Viewer({ content, glossary }: ViewerProps) {
  const parsedContent = useMemo(() => parseContent(content), [content]);
  const items = glossary?.items;
  const viewerContent = useMemo(() => annotateSafely(parsedContent, items), [parsedContent, items]);

  const editor = useEditor({
    extensions: VIEWER_EXTENSIONS,
    content: viewerContent,
    editable: false,
    immediatelyRender: false,
  });

  // 표 머리글 색은 여기서 정하지 않는다. 테마의 detail.proseClass가 정한다
  const body = (
    <div className="post-body prose max-w-none prose-gray dark:prose-invert [&_p]:whitespace-pre-wrap! [&_pre]:my-4! [&_pre]:rounded-lg! [&_pre]:bg-[#1E1E1E]! [&_pre]:p-4! [&_pre]:text-white! [&_pre_code]:font-mono! [&_pre_code]:text-sm! [&_table]:w-full! [&_table]:border-collapse! [&_td]:border! [&_td]:border-gray-300! [&_td]:p-2! [&_th]:border! [&_th]:border-gray-300! [&_th]:p-2! [&_th]:font-bold!">
      <EditorContent editor={editor} />
    </div>
  );

  return items?.length ? <GlossaryProvider items={items}>{body}</GlossaryProvider> : body;
}
