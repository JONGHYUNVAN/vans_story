/** 용어 사전 공개 API 응답. 원본은 vans_devblog_fastapi `app/schemas/glossary.py` 다. */

export interface GlossaryDomain {
  slug: string;
  label: string;
}

/** 같은 표제어의 다른 승인된 뜻. 툴팁 아래쪽 "다른 영역에서는" 목록 */
export interface GlossaryOtherSense {
  sense_key: string;
  domains: GlossaryDomain[];
  definition: string;
}

export interface PostGlossaryItem {
  sense_key: string;
  headword_key: string;
  /** 본문에 실제로 나오는 표기. 조사가 붙어 있을 수 있고, 첫 등장 하나만 감싼다 */
  surface: string;
  section_id: string;
  term_ko: string;
  term_en: string | null;
  /** 첫째가 주 영역 */
  domains: GlossaryDomain[];
  definition: string;
  /** other_senses 가 있을 때만 비어 있지 않다 */
  distinguisher: string;
  other_senses: GlossaryOtherSense[];
}

export interface PostGlossaryPublic {
  post_id: string;
  /** 승인된 항목이 아직 없으면 빈 배열 */
  items: PostGlossaryItem[];
  extracted_at: string;
}

export interface GlossaryPostRef {
  post_id: string;
  title: string;
  /** /post/view/{main_category}/{post_id} 링크용 */
  main_category: string;
}

export interface GlossarySense {
  sense_key: string;
  /** 표제어 안 순번 */
  number: number;
  domains: GlossaryDomain[];
  term_ko: string;
  definition: string;
  distinguisher: string;
  posts: GlossaryPostRef[];
}

export interface GlossaryHeadword {
  key: string;
  term_ko: string;
  term_en: string | null;
  aliases: string[];
  senses: GlossarySense[];
}

export interface GlossaryTermList {
  items: GlossaryHeadword[];
  total: number;
}
