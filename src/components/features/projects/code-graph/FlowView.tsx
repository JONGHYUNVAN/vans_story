'use client';

import { useState } from 'react';
import MermaidDiagram from '@/components/ui/MermaidDiagram';
import { useTranslation } from '@/hooks/useTranslation';
import type { CodeGraphFlow, FlowHop } from '@/types/codeGraph';
import { useCodeGraphData } from './useCodeGraphData';

// 백엔드 models/service_graph.py 의 FLOWS 고정 표와 같은 키다
const FLOW_KEYS = ['search', 'publish', 'posts', 'auth'] as const;

/** 고정 표의 hop 이 코드와 안 맞는 이유. verified 는 호출 코드와 대상 엔드포인트를 모두 확인했다는 뜻이다. */
function unverifiedReason(hop: FlowHop): string | null {
  if (hop.verified) return null;
  if (hop.call_sites.length === 0) return 'CodeGraph.noCallSite';
  return hop.status === 'missing' ? 'CodeGraph.endpointMissing' : 'CodeGraph.endpointUnknown';
}

/** 서비스를 가로지르는 요청 경로를 시퀀스 다이어그램과 hop 별 요청·응답 스키마로 보여 준다. */
export default function FlowView() {
  const { t } = useTranslation('CodeGraph');
  const [flowKey, setFlowKey] = useState<(typeof FLOW_KEYS)[number]>(FLOW_KEYS[0]);
  const {
    data: flow,
    isLoading,
    hasError,
  } = useCodeGraphData<CodeGraphFlow>(`/api/code-graph/flows/${flowKey}`);

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {FLOW_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === flowKey}
            onClick={() => setFlowKey(key)}
            className={`rounded-md border px-2.5 py-1 text-xs ${
              key === flowKey
                ? 'border-blue-700 bg-blue-50 text-blue-800'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-sm text-gray-500">{t('CodeGraph.loading')}</p>}
      {hasError && <p className="text-sm text-red-600">{t('CodeGraph.loadFailed')}</p>}

      {flow && (
        <>
          <p className="text-sm font-medium">{flow.title}</p>
          <MermaidDiagram chart={flow.mermaid} />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gray-300 text-gray-600">
                <tr>
                  <th className="p-1.5">{t('CodeGraph.hop')}</th>
                  <th className="p-1.5">{t('CodeGraph.endpoint')}</th>
                  <th className="p-1.5">{t('CodeGraph.requestSchema')}</th>
                  <th className="p-1.5">{t('CodeGraph.responseSchema')}</th>
                  <th className="p-1.5">{t('CodeGraph.callSites')}</th>
                </tr>
              </thead>
              <tbody>
                {flow.hops.map((hop) => {
                  const reason = unverifiedReason(hop);
                  return (
                    <tr
                      key={`${hop.caller}-${hop.http_method}-${hop.path}`}
                      className="border-b border-gray-200 align-top"
                    >
                      <td className="p-1.5 whitespace-nowrap">
                        {hop.caller} → {hop.callee}
                      </td>
                      <td className="p-1.5 font-mono break-all">
                        {hop.http_method} {hop.path}
                      </td>
                      <td className="p-1.5 font-mono">{hop.request_schema ?? '-'}</td>
                      <td className="p-1.5 font-mono">{hop.response_schema ?? '-'}</td>
                      <td className="p-1.5 font-mono break-all">
                        {hop.call_sites.map((site) => (
                          <div key={site}>{site}</div>
                        ))}
                        {reason && <span className="text-amber-700">{t(reason)}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
