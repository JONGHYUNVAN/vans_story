/**
 * 용어 표시 문자열 규칙. 툴팁(GlossaryTerm)과 글 끝 "용어" 블록(PostGlossary)이 같은 표기를 쓰도록 한 곳에 둔다.
 * 영역 라벨은 백엔드 DOMAINS 표의 표시 이름을 그대로 받아 잇기만 한다(08 문서 2.2절 "표시 규칙").
 * 순수 함수라 서버·클라이언트 어디서나 같은 결과다.
 */
import type { GlossaryDomain } from '@/types/glossary';

/** 영역 라벨을 가운뎃점으로 잇는다. 첫째가 주 영역이라 순서를 지킨다 */
export function formatDomains(domains: GlossaryDomain[]): string {
  return domains.map((domain) => domain.label).join(' · ');
}

/** `무상태 (stateless)`. 영어 표기가 없으면 한국어만 */
export function formatTerm(termKo: string, termEn: string | null): string {
  return termEn ? `${termKo} (${termEn})` : termKo;
}
