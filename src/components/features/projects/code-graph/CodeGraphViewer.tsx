'use client';

import { useState } from 'react';
import { showAlert } from '@/lib/alerts';
import { useTranslation } from '@/hooks/useTranslation';
import type { CodeGraphSummary } from '@/types/codeGraph';
import CodeGraphWorkspace from './CodeGraphWorkspace';
import FlowView from './FlowView';
import { useCodeGraphData } from './useCodeGraphData';

const FLOWS_TAB = 'flows';

/** 저장소별 의존 그래프·진단과 서비스 간 e2e 흐름 뷰어. 데이터는 vans_devblog_fastapi 가 코드에서 만든다. */
export default function CodeGraphViewer() {
  const { t, locale } = useTranslation('CodeGraph');

  const {
    data: summaries,
    isLoading,
    hasError,
  } = useCodeGraphData<CodeGraphSummary[]>('/api/code-graph');
  const [selectedTab, setSelectedTab] = useState<string | null>(null);

  const tab = selectedTab ?? summaries?.[0]?.repo ?? null;
  const summary = summaries?.find((each) => each.repo === tab) ?? null;

  const handleCopyContext = async (repo: string) => {
    try {
      const response = await fetch(`/api/code-graph/${repo}/context`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      await navigator.clipboard.writeText(await response.text());
      showAlert(t('CodeGraph.copied'), undefined, 'success');
    } catch (error) {
      console.error('코드 그래프 요약 복사 실패:', error);
      showAlert(t('CodeGraph.copyFailed'), undefined, 'error');
    }
  };

  return (
    <div className="mb-8 text-gray-900">
      <h3 className="mb-2 text-xl font-semibold">{t('CodeGraph.title')}</h3>
      <p className="mb-4 text-gray-600">{t('CodeGraph.description')}</p>

      {isLoading && <p className="text-sm text-gray-500">{t('CodeGraph.loading')}</p>}
      {hasError && <p className="text-sm text-red-600">{t('CodeGraph.loadFailed')}</p>}
      {summaries?.length === 0 && <p className="text-sm text-gray-500">{t('CodeGraph.empty')}</p>}

      {summaries && summaries.length > 0 && tab && (
        <>
          <div className="mb-3 flex flex-wrap gap-1.5" role="tablist">
            {[...summaries.map((each) => each.repo), FLOWS_TAB].map((name) => {
              const each = summaries.find((candidate) => candidate.repo === name);
              const violations = each?.violation_count ?? 0;
              const isTypeOnly = violations > 0 && violations === each?.type_only_violation_count;
              return (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={tab === name}
                  onClick={() => setSelectedTab(name)}
                  className={`rounded-md border px-3 py-1.5 text-sm ${
                    tab === name
                      ? 'border-gray-900 bg-gray-900 text-white'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {name === FLOWS_TAB ? t('CodeGraph.flowsTab') : name}
                  {violations > 0 && (
                    <span
                      className={`ml-1.5 rounded-full px-1.5 text-xs text-white ${
                        isTypeOnly ? 'bg-amber-600' : 'bg-red-600'
                      }`}
                    >
                      {violations}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {summary ? (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gray-500">
                <span className="font-mono">{summary.commit_sha.slice(0, 7)}</span>
                <span>{new Date(summary.analyzed_at).toLocaleString(locale)}</span>
                <button
                  type="button"
                  onClick={() => handleCopyContext(summary.repo)}
                  className="ml-auto rounded-md border border-gray-300 bg-white px-2.5 py-1 text-gray-700 hover:bg-gray-100"
                >
                  {t('CodeGraph.copyContext')}
                </button>
              </div>
              <CodeGraphWorkspace key={summary.repo} repo={summary.repo} />
            </>
          ) : (
            <FlowView />
          )}
        </>
      )}
    </div>
  );
}
