'use client';

import { useState } from 'react';
import MermaidDiagram from '@/components/ui/MermaidDiagram';
import { buildEgoChart, buildLayerChart, collectEgoNetwork } from '@/lib/code-graph/graph';
import { useTranslation } from '@/hooks/useTranslation';
import type { CodeGraph } from '@/types/codeGraph';
import DiagnosticsPanel from './DiagnosticsPanel';
import FileInspector from './FileInspector';
import { useCodeGraphData } from './useCodeGraphData';

const MIN_HOPS = 1;
const MAX_HOPS = 3;

interface CodeGraphWorkspaceProps {
  repo: string;
}

/** 진단 목록 · 그래프 · 파일 인스펙터 3단. 저장소가 바뀌면 부모의 key 로 선택 상태까지 초기화된다. */
export default function CodeGraphWorkspace({ repo }: CodeGraphWorkspaceProps) {
  const { t } = useTranslation('CodeGraph');
  const {
    data: codeGraph,
    isLoading,
    hasError,
  } = useCodeGraphData<CodeGraph>(`/api/code-graph/${repo}`);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [hops, setHops] = useState(MIN_HOPS);

  if (isLoading) return <p className="text-sm text-gray-500">{t('CodeGraph.loading')}</p>;
  if (hasError || !codeGraph) {
    return <p className="text-sm text-red-600">{t('CodeGraph.loadFailed')}</p>;
  }

  const ego = selectedFile ? collectEgoNetwork(codeGraph.graph.edges, selectedFile, hops) : null;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[15rem_minmax(0,1fr)_15rem]">
      <DiagnosticsPanel
        codeGraph={codeGraph}
        selectedFile={selectedFile}
        onSelect={setSelectedFile}
      />

      <div className="min-w-0">
        {ego ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600">
            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              className="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-gray-700 hover:bg-gray-100"
            >
              {t('CodeGraph.overview')}
            </button>
            <label className="flex items-center gap-2">
              {t('CodeGraph.hops', { count: hops })}
              <input
                type="range"
                min={MIN_HOPS}
                max={MAX_HOPS}
                value={hops}
                onChange={(event) => setHops(Number(event.target.value))}
              />
            </label>
            <span className="text-orange-700">
              {t('CodeGraph.upstreamCount', { count: ego.upstream.length })}
            </span>
            <span className="text-blue-700">
              {t('CodeGraph.downstreamCount', { count: ego.downstream.length })}
            </span>
          </div>
        ) : (
          <p className="text-xs text-gray-600">{t('CodeGraph.layerHint')}</p>
        )}
        <MermaidDiagram chart={ego ? buildEgoChart(ego) : buildLayerChart(codeGraph)} />
      </div>

      <FileInspector codeGraph={codeGraph} file={selectedFile} onSelect={setSelectedFile} />
    </div>
  );
}
