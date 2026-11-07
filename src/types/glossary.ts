/**
 * 용어 사전 공개 API 응답 타입. 원본은 vans_devblog_fastapi `app/schemas/glossary.py` 와 1:1 이라 거기가 바뀌면 같이 고친다.
 * 서버 컴포넌트(getPostGlossary)·BFF(/api/glossary/*)·툴팁(useGlossaryTerm)이 같은 모양을 쓴다.
 * 응답에는 승인된 표제어·뜻만 오므로 상태 필드가 없다. 영역은 슬러그와 표시 이름을 같이 받아 프런트가 표를 복사하지 않는다.
 */

/** 영역 한 칸. label 은 백엔드 DOMAINS 표의 한국어 표시 이름 */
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

/** 글 하나의 용어 항목. 툴팁 위쪽(이 글의 뜻)과 아래쪽(other_senses)을 한 번에 담아 호버 때 요청이 없다 */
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

/** GET /api/v1/glossary/posts/{post_id}/ 응답. 사람이 쓴 글은 404 라 이 타입이 오지 않는다(null) */
export interface PostGlossaryPublic {
  post_id: string;
  /** 승인된 항목이 아직 없으면 빈 배열 */
  items: PostGlossaryItem[];
  extracted_at: string;
}

/** 뜻을 쓰는 발행 글 한 줄. 전역 사전에서 글로 잇는 링크 재료 */
export interface GlossaryPostRef {
  post_id: string;
  title: string;
  /** /post/view/{main_category}/{post_id} 링크용 */
  main_category: string;
}

/** 전역 사전·표제어 조회의 뜻 한 칸. term_ko 가 비면 표제어 값을 쓴다(headword.ts) */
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

/** GET /api/v1/glossary/headwords/{key}/ 응답. 표제어와 승인된 뜻 전부. 승인 전 표제어는 404 */
export interface GlossaryHeadword {
  key: string;
  term_ko: string;
  term_en: string | null;
  aliases: string[];
  senses: GlossarySense[];
}

/** GET /api/v1/glossary/terms/ 응답. total 은 q 로 거른 뒤의 전체 수라 페이지 수를 계산할 수 있다 */
export interface GlossaryTermList {
  items: GlossaryHeadword[];
  total: number;
}
