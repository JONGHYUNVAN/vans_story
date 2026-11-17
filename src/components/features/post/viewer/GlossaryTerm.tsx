/**
 * 본문 안 용어 인라인 노드와 그 React 노드 뷰 (08 문서 2.8절, D-66).
 * annotateGlossary 가 끼워 넣은 glossaryTerm 노드를 TipTap 뷰어가 이 확장으로 그린다. 에디터에는 없다: 용어 노드는 저장되는
 * 본문의 일부가 아니라 읽을 때만 덧씌우는 것이라, 작성자가 편집하는 JSON 에 섞이면 안 된다.
 * 툴팁은 맨 위에 이 글에서 쓰인 뜻과 영역, 아래에 같은 표제어의 다른 승인된 뜻을 보인다(뜻 하나만 보일 거면 각주로 족하다는 사용자 판단).
 * 데이터는 useGlossaryTerm 이 준다(글 페이지는 컨텍스트, 밖에서는 표제어 BFF). 터치 화면에는 호버가 없어 탭 토글이다.
 */
'use client';

import { mergeAttributes, Node } from '@tiptap/core';
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import type { ReactNodeViewProps } from '@tiptap/react';
import { useTranslation } from '@/hooks/useTranslation';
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

/** 노드 하나의 뷰. 밑줄 친 표면형이 트리거고, 뜻을 아직 못 받았으면 툴팁에 로딩·실패 문구를 보인다 */
function GlossaryTermView({ node }: ReactNodeViewProps) {
  const { senseKey, headwordKey } = node.attrs as { senseKey: string; headwordKey: string };
  const { t } = useTranslation('Post');
  const { status, item } = useGlossaryTerm(senseKey, headwordKey);

  const content = item ? (
    <GlossaryTooltipBody item={item} />
  ) : (
    <span>{t(status === 'error' ? 'post.glossary.loadFailed' : 'post.glossary.loading')}</span>
  );

  // 280px 은 정의 두 문장과 다른 뜻 한두 줄이 들어가는 폭이고, 가장 좁은 폰(320px)에서도 양쪽 여백이 남는다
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

  // 노드를 선택 단위로 만들지 않아 본문 드래그·복사가 일반 텍스트처럼 동작한다
  selectable: false,

  // 뜻 키와 표제어 키를 둘 다 둔다: 글 페이지는 뜻 키로 컨텍스트를 찾고, 밖에서는 표제어 키로 BFF 를 부른다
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

  // HTML 로 직렬화된 본문을 다시 읽을 때를 위한 것이다. JSON 경로에서는 attrs 가 그대로 온다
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
