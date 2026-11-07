import type { JSONContent } from '@tiptap/core';
import type { PostGlossaryItem } from '@/types/glossary';

/** 뷰어가 본문에 끼워 넣는 인라인 노드 이름. 확장(GlossaryTerm.tsx)과 같아야 한다 */
export const GLOSSARY_TERM_NODE = 'glossaryTerm';

/** 감쌀 때 필요한 항목 정보만. 테스트와 다른 호출처가 전체 항목을 만들 필요가 없게 */
export type GlossaryTarget = Pick<PostGlossaryItem, 'sense_key' | 'headword_key' | 'surface'>;

export interface AnnotateGlossaryResult {
  content: JSONContent;
  /** 본문에서 surface 를 찾지 못한 항목의 surface (문서 순서가 아니라 items 순서) */
  missing: string[];
}

type Marks = NonNullable<JSONContent['marks']>;

function hasCodeMark(node: JSONContent): boolean {
  return node.marks?.some((mark) => mark.type === 'code') ?? false;
}

/** 조각마다 marks 배열을 따로 복사해 세 조각이 한 배열을 공유하지 않게 한다 */
function textNode(text: string, marks: Marks | undefined): JSONContent {
  return marks ? { type: 'text', text, marks: structuredClone(marks) } : { type: 'text', text };
}

function termNode(item: GlossaryTarget, marks: Marks | undefined): JSONContent {
  return {
    type: GLOSSARY_TERM_NODE,
    attrs: { senseKey: item.sense_key, headwordKey: item.headword_key },
    content: [textNode(item.surface, marks)],
  };
}

/**
 * parent.content 를 문서 순서로 훑어 surface 가 든 첫 텍스트 노드를 [앞][용어][뒤]로 쪼갠다.
 * 코드 블록, code 마크 텍스트, 이미 감싼 용어 노드(중첩 금지)는 건너뛴다. 감쌌으면 true.
 */
function wrapFirstOccurrence(parent: JSONContent, item: GlossaryTarget): boolean {
  const children = parent.content;
  if (!children) return false;

  for (let index = 0; index < children.length; index += 1) {
    const child = children[index];
    if (child.type === 'codeBlock' || child.type === GLOSSARY_TERM_NODE) continue;

    if (child.type === 'text') {
      if (typeof child.text !== 'string' || hasCodeMark(child)) continue;
      const at = child.text.indexOf(item.surface);
      if (at < 0) continue;

      const before = child.text.slice(0, at);
      const after = child.text.slice(at + item.surface.length);
      const pieces: JSONContent[] = [];
      if (before) pieces.push(textNode(before, child.marks));
      pieces.push(termNode(item, child.marks));
      if (after) pieces.push(textNode(after, child.marks));
      children.splice(index, 1, ...pieces);
      return true;
    }

    if (wrapFirstOccurrence(child, item)) return true;
  }

  return false;
}

/**
 * TipTap JSON 본문에서 항목마다 surface 의 첫 등장(한 텍스트 노드 안)을 glossaryTerm 노드로 감싼다.
 * 입력은 바꾸지 않고 깊은 복사본을 돌려준다. 못 찾은 항목은 missing 에 모은다.
 */
export function annotateGlossary(
  content: JSONContent,
  items: GlossaryTarget[],
): AnnotateGlossaryResult {
  const doc = structuredClone(content);
  const missing: string[] = [];

  for (const item of items) {
    if (!item.surface || !wrapFirstOccurrence(doc, item)) missing.push(item.surface);
  }

  return { content: doc, missing };
}
