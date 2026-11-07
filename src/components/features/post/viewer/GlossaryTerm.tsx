'use client';

import { mergeAttributes, Node } from '@tiptap/core';
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import type { ReactNodeViewProps } from '@tiptap/react';
import { useTranslation } from '@/lib/i18n';
import { GLOSSARY_TERM_NODE } from '@/lib/glossary/annotate';
import { formatDomains, formatTerm } from '@/lib/glossary/format';
import { useGlossaryTerm } from '@/lib/glossary/useGlossaryTerm';
import TermTooltip from '@/components/features/stocks/detail/TermTooltip';
import type { PostGlossaryItem } from '@/types/glossary';

interface GlossaryTooltipBodyProps {
  item: PostGlossaryItem;
}

/**
 * 툴팁 내용. 패널이 본문(.prose) 안에 그려지므로 p·ul·hr·strong 같은 prose 가 꾸미는 태그는 피하고,
 * 어두운 테마가 글자색을 흰색으로 강제해도 흐려지도록 색 대신 opacity 로 낮춘다.
 */
function GlossaryTooltipBody({ item }: GlossaryTooltipBodyProps) {
  const { t } = useTranslation('Post');
  const hasOtherSenses = item.other_senses.length > 0;

  return (
    <div className="text-left">
      <div>
        <span className="font-semibold">{formatTerm(item.term_ko, item.term_en)}</span>
        <span className="ml-1.5 text-[10px] opacity-70">
          {formatDomains(item.domains)}
          {hasOtherSenses && item.distinguisher ? ` (${item.distinguisher})` : ''}
        </span>
      </div>
      <div className="mt-0.5">{item.definition}</div>
      {hasOtherSenses && (
        <>
          <div role="separator" className="my-1.5 border-t border-zinc-700" />
          <div className="text-[10px] opacity-70">{t('post.glossary.otherSenses')}</div>
          {item.other_senses.map((sense) => (
            <div key={sense.sense_key} className="mt-0.5">
              <span className="opacity-70">[{formatDomains(sense.domains)}]</span>{' '}
              {sense.definition}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function GlossaryTermView({ node }: ReactNodeViewProps) {
  const { senseKey, headwordKey } = node.attrs as { senseKey: string; headwordKey: string };
  const { t } = useTranslation('Post');
  const { status, item } = useGlossaryTerm(senseKey, headwordKey);

  const content = item ? (
    <GlossaryTooltipBody item={item} />
  ) : (
    <span>{t(status === 'error' ? 'post.glossary.loadFailed' : 'post.glossary.loading')}</span>
  );

  return (
    <NodeViewWrapper as="span">
      <TermTooltip tapToggle width={280} content={content}>
        <NodeViewContent<'span'>
          as="span"
          className="underline decoration-dotted decoration-1 underline-offset-4"
        />
      </TermTooltip>
    </NodeViewWrapper>
  );
}

/**
 * 본문 안 용어 인라인 노드. annotateGlossary 가 끼워 넣고 뷰어만 알며, 에디터 확장 목록에는 넣지 않는다.
 */
export const GlossaryTerm = Node.create({
  name: GLOSSARY_TERM_NODE,

  group: 'inline',

  inline: true,

  content: 'text*',

  selectable: false,

  addAttributes() {
    return {
      senseKey: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-sense-key'),
        renderHTML: (attributes) => ({ 'data-sense-key': attributes.senseKey }),
      },
      headwordKey: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-headword-key'),
        renderHTML: (attributes) => ({ 'data-headword-key': attributes.headwordKey }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-sense-key]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes, { class: 'glossary-term' }), 0];
  },

  addNodeView() {
    return ReactNodeViewRenderer(GlossaryTermView);
  },
});
