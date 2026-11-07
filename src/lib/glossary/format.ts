import type { GlossaryDomain } from '@/types/glossary';

/** 영역 라벨을 가운뎃점으로 잇는다. 첫째가 주 영역이라 순서를 지킨다 */
export function formatDomains(domains: GlossaryDomain[]): string {
  return domains.map((domain) => domain.label).join(' · ');
}

/** `무상태 (stateless)`. 영어 표기가 없으면 한국어만 */
export function formatTerm(termKo: string, termEn: string | null): string {
  return termEn ? `${termKo} (${termEn})` : termKo;
}
