/**
 * 글 끝 "제작 기록" 블록 (08 문서 3.6절, D-67, Q-29: 접힘). PostDetail 이 서버에서 받은 ProvenancePublic 을 넘긴다.
 * 어느 단계에서 어느 벤더의 어느 모델이 무엇을 했는지 독자에게 보이는 것이 목적이라, 단계 이름·결과 문장·수치는 백엔드 것을 그대로 쓴다.
 * 실패 시도도 표에 들어가므로 시도 수와 실패 수를 함께 적는다. 기록이 없는 글(null)은 블록 자체가 없다.
 */
'use client';

import { useTranslation } from '@/hooks/useTranslation';
import type { ProvenanceModel, ProvenancePublic } from '@/types/provenance';

interface PostProvenanceProps {
  /** 제작 기록 응답. 사람이 쓴 글·아직 기록이 없는 글·조회 실패는 null */
  data: ProvenancePublic | null;
}

/** `anthropic/claude-opus-5-5 (high)`. effort 가 없으면 괄호도 없다 */
function formatModel(model: ProvenanceModel): string {
  const name = `${model.provider}/${model.model_id}`;
  return model.effort ? `${name} (${model.effort})` : name;
}

/** 서버·브라우저 로케일이 달라도 같은 문자열이 나오게 고정한다(하이드레이션 불일치 방지) */
const tokenFormat = new Intl.NumberFormat('en-US');

/**
 * 본문 아래 접힌 제작 기록: 작성 모델·버전·토큰 한 줄과 단계별 표. 사람이 쓴 글(null)은 아무것도 그리지 않는다.
 * 단계 이름(label)과 결과(outcome)는 백엔드가 만든 한국어 문장이라 그대로 보인다.
 */
export default function PostProvenance({ data }: PostProvenanceProps) {
  const { t } = useTranslation('Post');
  if (!data) return null;

  // 머리말 노트의 "v1 → vN" 과 같은 근거(authored_version). 다듬기가 버전을 더 올렸으면 발행 버전을 괄호로 덧붙인다
  const versions =
    data.final_version === data.authored_version
      ? `v1 → v${data.authored_version}`
      : `v1 → v${data.authored_version} (${t('post.provenance.publishedVersion', { version: data.final_version })})`;

  return (
    <details className="rounded-md border border-current/20 text-sm">
      <summary className="cursor-pointer px-3 py-2 font-medium">
        {t('post.provenance.summary')}
      </summary>
      <div className="space-y-3 px-3 pb-3">
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <div className="flex gap-1">
            <dt className="opacity-60">{t('post.provenance.writer')}</dt>
            <dd>{formatModel(data.writer)}</dd>
          </div>
          <div className="flex gap-1">
            <dt className="opacity-60">{t('post.provenance.versions')}</dt>
            <dd>{versions}</dd>
          </div>
          <div className="flex gap-1">
            <dt className="opacity-60">{t('post.provenance.tokens')}</dt>
            <dd>{tokenFormat.format(data.total_tokens)}</dd>
          </div>
          {data.level !== null && (
            <div className="flex gap-1">
              <dt className="opacity-60">{t('post.provenance.level')}</dt>
              <dd>{data.level}</dd>
            </div>
          )}
        </dl>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-current/20">
                <th className="py-1 pr-3 font-medium">{t('post.provenance.stage')}</th>
                <th className="py-1 pr-3 font-medium">{t('post.provenance.model')}</th>
                <th className="py-1 pr-3 font-medium">{t('post.provenance.prompt')}</th>
                <th className="py-1 pr-3 font-medium">{t('post.provenance.attempts')}</th>
                <th className="py-1 pr-3 font-medium">{t('post.provenance.tokens')}</th>
                <th className="py-1 font-medium">{t('post.provenance.outcome')}</th>
              </tr>
            </thead>
            <tbody>
              {data.stages.map((stage, index) => {
                const failed = stage.calls.filter((call) => !call.succeeded).length;
                return (
                  // 같은 단계가 렌즈·버전별로 되풀이되므로 순번을 키에 넣는다
                  <tr
                    key={`${stage.stage}-${index}`}
                    className="border-b border-current/10 align-top"
                  >
                    <td className="py-1 pr-3 whitespace-nowrap">{stage.label}</td>
                    <td className="py-1 pr-3">
                      {stage.models.map((model) => (
                        <div key={`${model.provider}/${model.model_id}/${model.effort ?? ''}`}>
                          {formatModel(model)}
                        </div>
                      ))}
                    </td>
                    <td className="py-1 pr-3 whitespace-nowrap">
                      {stage.prompt_template_versions.join(', ')}
                    </td>
                    <td className="py-1 pr-3 whitespace-nowrap">
                      {stage.calls.length}
                      {failed > 0 && (
                        <span className="opacity-60">
                          {' '}
                          ({t('post.provenance.failed', { count: failed })})
                        </span>
                      )}
                    </td>
                    <td className="py-1 pr-3 whitespace-nowrap">
                      {tokenFormat.format(stage.prompt_tokens + stage.completion_tokens)}
                    </td>
                    <td className="py-1">{stage.outcome}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}
