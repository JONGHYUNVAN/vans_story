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
    term_ko: sense.term_ko || headword.term_ko,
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
