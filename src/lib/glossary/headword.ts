/**
 * 표제어 응답(/api/glossary/headwords/{key})을 글 페이지 항목 모양으로 맞추는 순수 함수.
 * 툴팁 본문(GlossaryTooltipBody)이 PostGlossaryItem 한 타입만 알게 하려는 것이다: 글 페이지에서는 글 단위 응답에서,
 * 글 페이지 밖에서는 표제어 응답에서 온 값을 같은 컴포넌트가 그린다(08 문서 D-66 절충안).
 * 다른 뜻 목록도 글 단위 응답과 같은 규칙으로 만든다(이 뜻을 뺀 승인된 뜻 전부).
 */
import type { GlossaryHeadword, PostGlossaryItem } from '@/types/glossary';

/**
 * 표제어 응답에서 뜻 하나를 골라 글 페이지 항목과 같은 모양으로 만든다. 글 페이지 밖에서 툴팁이 쓴다.
 * surface·section_id 는 본문이 없으니 비운다. 뜻이 없으면 null.
 */
export function glossaryItemFromHeadword(
  headword: GlossaryHeadword,
  senseKey: string,
): PostGlossaryItem | null {
  const sense = headword.senses.find((each) => each.sense_key === senseKey);
  if (!sense) return null;

  return {
    sense_key: sense.sense_key,
    headword_key: headword.key,
    surface: '',
    section_id: '',
    term_ko: sense.term_ko || headword.term_ko, // 뜻마다 표기가 다를 때만 뜻의 값이 있다(백엔드 glossary_views 와 같은 규칙)
    term_en: headword.term_en,
    domains: sense.domains,
    definition: sense.definition,
    distinguisher: sense.distinguisher,
    other_senses: headword.senses
      .filter((each) => each.sense_key !== senseKey)
      .map((each) => ({
        sense_key: each.sense_key,
        domains: each.domains,
        definition: each.definition,
      })),
  };
}
