/**
 * 글 끝 "용어" 블록 (08 문서 2.8절, Q-29: 접힘, 태그 아래). PostDetail 이 서버에서 받은 글 단위 응답을 넘긴다.
 * 본문에서 표면형을 못 찾아 밑줄이 안 생긴 용어도 여기에는 나오므로, 툴팁이 놓친 용어의 안전망이다.
 * 응답에는 승인된 항목만 있어 상태를 다시 보지 않는다. 다른 영역의 뜻은 개수만 적는다(링크는 전역 페이지 뒤, G-9).
 */
'use client';

import { useTranslation } from '@/hooks/useTranslation';
import { formatDomains, formatTerm } from '@/lib/glossary/format';
import type { PostGlossaryPublic } from '@/types/glossary';

interface PostGlossaryProps {
  /** 글 단위 응답. 사람이 쓴 글·조회 실패는 null */
  data: PostGlossaryPublic | null;
}

/**
 * 본문 아래 접힌 용어 목록. 사람이 쓴 글(null)과 승인 항목이 없는 글은 아무것도 그리지 않는다.
 * 테마가 밝든 어둡든 글자색을 물려받고 선은 currentColor 로 그린다.
 */
export default function PostGlossary({ data }: PostGlossaryProps) {
  const { t } = useTranslation('Post');
  const items = data?.items ?? [];
  if (items.length === 0) return null;

  return (
    <details className="rounded-md border border-current/20 text-sm">
      <summary className="cursor-pointer px-3 py-2 font-medium">
        {t('post.glossary.summary', { count: items.length })}
      </summary>
      <ul className="space-y-2 px-3 pb-3">
        {items.map((item) => (
          <li key={item.sense_key}>
            <span className="font-medium">{formatTerm(item.term_ko, item.term_en)}</span>
            <span className="opacity-60"> — {formatDomains(item.domains)} — </span>
            {item.definition}
            {item.other_senses.length > 0 && (
              <span className="ml-1 text-xs opacity-60">
                {t('post.glossary.otherSenseCount', { count: item.other_senses.length })}
              </span>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
