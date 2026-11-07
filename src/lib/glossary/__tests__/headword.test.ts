// glossaryItemFromHeadword: 표제어 응답 → 글 페이지 항목 변환(표기 폴백, 다른 뜻 목록, 없는 뜻은 null)
import { describe, it, expect } from 'vitest';
import { glossaryItemFromHeadword } from '@/lib/glossary/headword';
import type { GlossaryHeadword } from '@/types/glossary';

const HEADWORD: GlossaryHeadword = {
  key: 'stateless',
  term_ko: '무상태',
  term_en: 'stateless',
  aliases: ['스테이트리스'],
  senses: [
    {
      sense_key: 's00001',
      number: 1,
      domains: [{ slug: 'backend', label: '백엔드' }],
      term_ko: '무상태',
      definition: '요청 사이에 서버가 클라이언트 상태를 저장하지 않는 설계다.',
      distinguisher: '서버 설계',
      posts: [],
    },
    {
      sense_key: 's00002',
      number: 2,
      domains: [{ slug: 'llm', label: '언어 모델' }],
      term_ko: '',
      definition: '대화 기록을 모델이 기억하지 않는 호출 방식이다.',
      distinguisher: '모델 호출',
      posts: [],
    },
  ],
};

describe('glossaryItemFromHeadword', () => {
  it('고른 뜻을 글 페이지 항목 모양으로 만들고 나머지 뜻을 other_senses 에 넣는다', () => {
    const item = glossaryItemFromHeadword(HEADWORD, 's00002');

    expect(item).toMatchObject({
      sense_key: 's00002',
      headword_key: 'stateless',
      surface: '',
      term_ko: '무상태',
      term_en: 'stateless',
      distinguisher: '모델 호출',
    });
    expect(item?.other_senses).toEqual([
      {
        sense_key: 's00001',
        domains: [{ slug: 'backend', label: '백엔드' }],
        definition: '요청 사이에 서버가 클라이언트 상태를 저장하지 않는 설계다.',
      },
    ]);
  });

  it('없는 뜻이면 null', () => {
    expect(glossaryItemFromHeadword(HEADWORD, 's99999')).toBeNull();
  });
});
