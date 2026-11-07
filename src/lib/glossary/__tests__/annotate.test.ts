// annotateGlossary: 첫 등장만 감싸기, 코드 건너뛰기, 마크 보존, 못 찾은 항목의 missing
import { describe, it, expect } from 'vitest';
import type { JSONContent } from '@tiptap/core';
import { annotateGlossary, GLOSSARY_TERM_NODE } from '@/lib/glossary/annotate';

const STATELESS = { sense_key: 's00001', headword_key: 'stateless', surface: '스테이트리스는' };

function paragraph(...content: JSONContent[]): JSONContent {
  return { type: 'paragraph', content };
}

function text(value: string, marks?: JSONContent['marks']): JSONContent {
  return marks ? { type: 'text', text: value, marks } : { type: 'text', text: value };
}

function doc(...content: JSONContent[]): JSONContent {
  return { type: 'doc', content };
}

/** 문서 안 glossaryTerm 노드를 문서 순서로 모은다 */
function termNodes(node: JSONContent): JSONContent[] {
  const own = node.type === GLOSSARY_TERM_NODE ? [node] : [];
  return [...own, ...(node.content ?? []).flatMap(termNodes)];
}

describe('annotateGlossary', () => {
  it('첫 등장만 [앞][용어][뒤] 로 쪼개고 뒤 등장은 그대로 둔다', () => {
    const input = doc(
      paragraph(text('서버가 스테이트리스는 아니다. 스테이트리스는 두 번째.')),
      paragraph(text('스테이트리스는 세 번째.')),
    );

    const { content, missing } = annotateGlossary(input, [STATELESS]);

    expect(missing).toEqual([]);
    expect(termNodes(content)).toHaveLength(1);
    expect(content.content?.[0].content).toEqual([
      text('서버가 '),
      {
        type: GLOSSARY_TERM_NODE,
        attrs: { senseKey: 's00001', headwordKey: 'stateless' },
        content: [text('스테이트리스는')],
      },
      text(' 아니다. 스테이트리스는 두 번째.'),
    ]);
    expect(content.content?.[1]).toEqual(paragraph(text('스테이트리스는 세 번째.')));
  });

  it('텍스트 노드 맨 앞·맨 끝에 있으면 빈 조각을 만들지 않는다', () => {
    const { content } = annotateGlossary(doc(paragraph(text('스테이트리스는'))), [STATELESS]);

    expect(content.content?.[0].content).toHaveLength(1);
    expect(content.content?.[0].content?.[0].type).toBe(GLOSSARY_TERM_NODE);
  });

  it('코드 블록과 code 마크 텍스트는 건너뛰고 다음 등장을 감싼다', () => {
    const input = doc(
      { type: 'codeBlock', content: [text('스테이트리스는 코드')] },
      paragraph(text('스테이트리스는', [{ type: 'code' }])),
      paragraph(text('본문의 스테이트리스는 여기')),
    );

    const { content, missing } = annotateGlossary(input, [STATELESS]);

    expect(missing).toEqual([]);
    expect(content.content?.[0]).toEqual(input.content?.[0]);
    expect(content.content?.[1]).toEqual(input.content?.[1]);
    expect(termNodes(content.content?.[2] ?? {})).toHaveLength(1);
  });

  it('세 조각 모두 원래 marks 를 지니고, 조각끼리 배열을 공유하지 않는다', () => {
    const marks = [{ type: 'bold' }, { type: 'link', attrs: { href: 'https://x.test' } }];
    const { content } = annotateGlossary(doc(paragraph(text('앞 스테이트리스는 뒤', marks))), [
      STATELESS,
    ]);

    const pieces = content.content?.[0].content ?? [];
    expect(pieces).toHaveLength(3);
    expect(pieces[0].marks).toEqual(marks);
    expect(pieces[1].content?.[0].marks).toEqual(marks);
    expect(pieces[2].marks).toEqual(marks);
    expect(pieces[0].marks).not.toBe(pieces[2].marks);
  });

  it('본문에 없는 surface 는 missing 에 모으고 빈 surface 도 missing 이다', () => {
    const input = doc(paragraph(text('아무 말')));
    const { content, missing } = annotateGlossary(input, [
      STATELESS,
      { sense_key: 's00002', headword_key: 'empty', surface: '' },
    ]);

    expect(missing).toEqual(['스테이트리스는', '']);
    expect(content).toEqual(input);
  });

  it('입력을 바꾸지 않는다', () => {
    const input = doc(paragraph(text('앞 스테이트리스는 뒤', [{ type: 'bold' }])));
    const snapshot = JSON.parse(JSON.stringify(input));

    annotateGlossary(input, [STATELESS]);

    expect(input).toEqual(snapshot);
  });

  it('여러 항목은 items 순서로 감싸고 이미 감싼 용어 안에는 중첩하지 않는다', () => {
    const input = doc(paragraph(text('스테이트리스는 설계다. 스테이트리스 서버.')));
    const shorter = { sense_key: 's00003', headword_key: 'stateless', surface: '스테이트리스' };

    const { content, missing } = annotateGlossary(input, [STATELESS, shorter]);

    expect(missing).toEqual([]);
    const terms = termNodes(content);
    expect(terms.map((term) => term.attrs?.senseKey)).toEqual(['s00001', 's00003']);
    expect(terms[1].content?.[0].text).toBe('스테이트리스');
    expect(content.content?.[0].content?.map((node) => node.type)).toEqual([
      GLOSSARY_TERM_NODE,
      'text',
      GLOSSARY_TERM_NODE,
      'text',
    ]);
  });

  it('중첩된 노드(표·목록) 안의 텍스트도 문서 순서로 찾는다', () => {
    const input = doc(
      {
        type: 'bulletList',
        content: [{ type: 'listItem', content: [paragraph(text('목록의 스테이트리스는'))] }],
      },
      paragraph(text('뒤의 스테이트리스는')),
    );

    const { content } = annotateGlossary(input, [STATELESS]);

    expect(termNodes(content.content?.[0] ?? {})).toHaveLength(1);
    expect(content.content?.[1]).toEqual(input.content?.[1]);
  });
});
