/** 제작 기록 공개 API 응답. 원본은 vans_devblog_fastapi `app/schemas/provenance.py` 다. */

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

export interface ProvenanceModel {
  provider: string;
  model_id: string;
  effort: string | null;
}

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

export interface ProvenanceVersion {
  version_number: number;
  origin_cause: string | null;
  model_id: string | null;
  passed_validation: boolean;
}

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
