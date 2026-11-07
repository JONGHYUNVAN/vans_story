// @vitest-environment jsdom
// GlossaryTerm 확장: annotateGlossary 결과가 TipTap 스키마를 통과하고 data-sense-key span 으로 렌더되는지
import { describe, it, expect } from 'vitest';
import { Editor } from '@tiptap/core';
import { EditorExtensions } from '@/components/features/post/editor/EditorExtensions';
import { GlossaryTerm } from '@/components/features/post/viewer/GlossaryTerm';
import { annotateGlossary } from '@/lib/glossary/annotate';

const DOC = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '서버가 스테이트리스는 아니다.', marks: [{ type: 'bold' }] }],
    },
  ],
};

describe('GlossaryTerm 노드', () => {
  it('annotateGlossary 결과가 스키마를 통과하고 data-sense-key span 으로 렌더된다', () => {
    const { content } = annotateGlossary(DOC, [
      { sense_key: 's00001', headword_key: 'stateless', surface: '스테이트리스는' },
    ]);
    const editor = new Editor({
      extensions: [...EditorExtensions, GlossaryTerm],
      content,
      editable: false,
    });

    const html = editor.getHTML();
    expect(html).toContain('data-sense-key="s00001"');
    expect(html).toContain('data-headword-key="stateless"');
    expect(html).toContain('class="glossary-term"');
    // 쪼개진 세 조각이 모두 굵게 유지된다
    expect(html.match(/<strong>/g)).toHaveLength(3);
    // TextAlign 이 paragraph 에 attrs.textAlign 을 붙이므로 부분 일치로 본다
    expect(editor.getJSON()).toMatchObject(content);

    editor.destroy();
  });

  it('에디터 확장 목록에는 glossaryTerm 이 없다', () => {
    expect(EditorExtensions.some((extension) => extension.name === 'glossaryTerm')).toBe(false);
  });
});
