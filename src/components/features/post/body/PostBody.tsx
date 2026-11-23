/**
 * 게시글 본문 읽기 전용 TipTap 뷰어. 에디터와 확장을 공유하되 용어 노드(glossaryTerm)만 더한다 (08 문서 2.8절).
 * PostArticle(서버 컴포넌트)이 본문 JSON 과 글 단위 용어 응답을 넘기면, 렌더 직전에 annotateGlossary 로 표면형 첫 등장을 감싸고
 * GlossaryProvider 로 항목을 노드 뷰에 공급한다. 용어 때문에 글이 안 보이는 일은 없어야 하므로 주석이 실패하면 원문을 그대로 그린다.
 * 저장된 본문은 바꾸지 않는다: 감싸기는 뷰어 메모리의 복사본에서만 일어난다.
 */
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

interface PostBodyProps {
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

/** 본문을 그린다. glossary 가 있으면 용어 밑줄·툴팁까지, 없거나 비면 예전과 같은 순수 뷰어다. */
export function PostBody({ content, glossary }: PostBodyProps) {
  const parsedContent = useMemo(() => parseContent(content), [content]);
  const items = glossary?.items;
  const viewerContent = useMemo(() => annotateSafely(parsedContent, items), [parsedContent, items]);

  const editor = useEditor({
    extensions: VIEWER_EXTENSIONS,
    content: viewerContent,
    editable: false,
    immediatelyRender: false, // SSR 에서 에디터를 만들지 않아 하이드레이션 불일치를 피한다
  });

  // 표 머리글 색은 여기서 정하지 않는다. 테마의 detail.proseClass가 정한다
  const body = (
    <div className="post-body prose max-w-none prose-gray dark:prose-invert [&_p]:whitespace-pre-wrap! [&_pre]:my-4! [&_pre]:rounded-lg! [&_pre]:bg-[#1E1E1E]! [&_pre]:p-4! [&_pre]:text-white! [&_pre_code]:font-mono! [&_pre_code]:text-sm! [&_table]:w-full! [&_table]:border-collapse! [&_td]:border! [&_td]:border-gray-300! [&_td]:p-2! [&_th]:border! [&_th]:border-gray-300! [&_th]:p-2! [&_th]:font-bold!">
      <EditorContent editor={editor} />
    </div>
  );

  return items?.length ? <GlossaryProvider items={items}>{body}</GlossaryProvider> : body;
}
