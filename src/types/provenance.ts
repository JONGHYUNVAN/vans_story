/**
 * 제작 기록 공개 API 응답 타입. 원본은 vans_devblog_fastapi `app/schemas/provenance.py` 와 1:1 이라 거기가 바뀌면 같이 고친다.
 * PostDetail 이 getPostProvenance 로 받아 PostProvenance 블록이 그린다. 호출 오류 문자열은 백엔드가 공개하지 않아 여기도 없다.
 * label·outcome 은 백엔드가 만든 한국어 문장이라 프런트가 번역하지 않는다.
 */

/** 단계 종류. 표시 이름은 label 로 따로 오므로 화면이 이 값을 번역하지 않는다 */
export type ProvenanceStageKind =
  | 'TOPIC'
  | 'WRITE'
  | 'REVIEW'
  | 'FACT_CHECK'
  | 'ARBITRATION'
  | 'REVISION'
  | 'POLISH'
  | 'FINAL_READ'
  | 'ASSESS_LEVEL'
  | 'GLOSSARY';

/** (벤더, 모델, effort) 한 조합. 작성자와 단계별 모델 목록에 쓴다 */
export interface ProvenanceModel {
  provider: string;
  model_id: string;
  effort: string | null;
}

/** 호출 시도 하나. 실패한 시도도 들어 있어 succeeded 로 가른다 */
export interface ProvenanceCall {
  call_id: string;
  kind: string;
  provider: string;
  model_id: string;
  effort: string | null;
  prompt_template_version: string;
  attempt_number: number;
  succeeded: boolean;
  prompt_tokens: number;
  completion_tokens: number;
  latency_ms: number;
  started_at: string;
}

/** 한 단계의 시도 묶음. 같은 단계가 렌즈·대상 버전별로 여러 번 나올 수 있어 표의 키에 순번을 쓴다 */
export interface ProvenanceStage {
  stage: ProvenanceStageKind;
  /** 백엔드가 만든 한국어 표시 이름. 그대로 보인다 */
  label: string;
  lens: string | null;
  scope: string | null;
  target_version: number | null;
  item_id: string | null;
  models: ProvenanceModel[];
  prompt_template_versions: string[];
  calls: ProvenanceCall[];
  prompt_tokens: number;
  completion_tokens: number;
  /** 백엔드가 만든 한국어 결과 문장. 그대로 보인다 */
  outcome: string;
}

/** 글 버전 한 줄. 머리말의 "v1 → vN" 과 같은 근거 */
export interface ProvenanceVersion {
  version_number: number;
  origin_cause: string | null;
  model_id: string | null;
  passed_validation: boolean;
}

/** GET /api/v1/agents/posts/{post_id}/provenance/ 응답. "제작 기록" 블록 하나를 그리는 데 필요한 전부 */
export interface ProvenancePublic {
  post_id: string;
  draft_id: string;
  round_id: string;
  round_seq: number;
  author_slot: string;
  author_provider: string;
  writer: ProvenanceModel;
  title: string;
  published_at: string;
  final_version: number;
  authored_version: number;
  versions: ProvenanceVersion[];
  iteration: number;
  level: number | null;
  user_level: number | null;
  prompt_template_versions: string[];
  stages: ProvenanceStage[];
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  call_count: number;
  failed_attempts: number;
  schema_version: number;
  built_at: string;
}
