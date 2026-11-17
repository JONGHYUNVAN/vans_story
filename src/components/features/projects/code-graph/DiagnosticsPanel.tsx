'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import type { CodeGraph } from '@/types/codeGraph';

const MAX_SEARCH_RESULTS = 30;

interface FileButtonProps {
  path: string;
  note?: string;
  isSelected: boolean;
  onSelect: (file: string) => void;
}

function FileButton({ path, note, isSelected, onSelect }: FileButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(path)}
      className={`block w-full rounded px-1.5 py-1 text-left font-mono text-xs break-all ${
        isSelected ? 'bg-blue-100 text-blue-900' : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      {path}
      {note && <span className="mt-0.5 block text-gray-500">{note}</span>}
    </button>
  );
}

interface DiagnosticSectionProps {
  title: string;
  count: number;
  isAlert?: boolean;
  children: ReactNode;
}

function DiagnosticSection({ title, count, isAlert = false, children }: DiagnosticSectionProps) {
  return (
    <details open={count > 0} className="rounded-md border border-gray-200">
      <summary className="cursor-pointer px-2 py-1.5 text-sm font-medium">
        {title}{' '}
        <span className={isAlert && count > 0 ? 'text-red-600' : 'text-gray-500'}>({count})</span>
      </summary>
      {count > 0 && <div className="max-h-56 overflow-y-auto px-1 pb-1">{children}</div>}
    </details>
  );
}

interface CycleGroupsProps {
  groups: string[][];
  selectedFile: string | null;
  onSelect: (file: string) => void;
}

function CycleGroups({ groups, selectedFile, onSelect }: CycleGroupsProps) {
  return groups.map((group) => (
    <div key={group.join('>')} className="mb-1 rounded border border-gray-200">
      {group.map((file) => (
        <FileButton key={file} path={file} isSelected={file === selectedFile} onSelect={onSelect} />
      ))}
    </div>
  ));
}

interface DiagnosticsPanelProps {
  codeGraph: CodeGraph;
  selectedFile: string | null;
  onSelect: (file: string) => void;
}

/**
 * 파일 검색과 진단 목록. 항목을 고르면 그 파일의 영향 반경으로 바뀐다.
 * orphan·hub 는 DI 저장소(Spring·NestJS)에서 꺼져 빈 목록으로 오므로, 0건을 "문제 없음"으로 보이지 않게 비면 숨긴다.
 */
export default function DiagnosticsPanel({
  codeGraph,
  selectedFile,
  onSelect,
}: DiagnosticsPanelProps) {
  const { t } = useTranslation('CodeGraph');
  const [query, setQuery] = useState('');
  const {
    layer_violations,
    cycle_groups,
    type_only_cycle_groups,
    orphan_files,
    hub_files,
    unassigned_files,
  } = codeGraph.diagnostics;
  const typeOnlyViolations = layer_violations.filter((violation) => violation.type_only).length;

  const keyword = query.trim().toLowerCase();
  const matches = keyword
    ? codeGraph.graph.nodes
        .filter((node) => node.id.toLowerCase().includes(keyword))
        .slice(0, MAX_SEARCH_RESULTS)
    : [];

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('CodeGraph.searchPlaceholder')}
        aria-label={t('CodeGraph.searchPlaceholder')}
        className="w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900"
      />
      {keyword && (
        <div className="max-h-56 overflow-y-auto rounded-md border border-gray-200 p-1">
          {matches.length === 0 && (
            <p className="p-1 text-xs text-gray-500">{t('CodeGraph.searchEmpty')}</p>
          )}
          {matches.map((node) => (
            <FileButton
              key={node.id}
              path={node.id}
              isSelected={node.id === selectedFile}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}

      <DiagnosticSection title={t('CodeGraph.violations')} count={layer_violations.length} isAlert>
        {typeOnlyViolations > 0 && (
          <p className="p-1 text-xs text-amber-700">
            {t('CodeGraph.typeOnlyViolations', { count: typeOnlyViolations })}
          </p>
        )}
        {layer_violations.map((violation) => (
          <FileButton
            key={`${violation.source}->${violation.target}`}
            path={violation.source}
            note={
              violation.type_only
                ? `→ ${violation.target} · ${t('CodeGraph.typeOnly')}`
                : `→ ${violation.target}`
            }
            isSelected={violation.source === selectedFile}
            onSelect={onSelect}
          />
        ))}
      </DiagnosticSection>

      <DiagnosticSection title={t('CodeGraph.cycles')} count={cycle_groups.length} isAlert>
        <CycleGroups groups={cycle_groups} selectedFile={selectedFile} onSelect={onSelect} />
      </DiagnosticSection>

      {type_only_cycle_groups.length > 0 && (
        <DiagnosticSection
          title={t('CodeGraph.typeOnlyCycles')}
          count={type_only_cycle_groups.length}
        >
          <CycleGroups
            groups={type_only_cycle_groups}
            selectedFile={selectedFile}
            onSelect={onSelect}
          />
        </DiagnosticSection>
      )}

      {unassigned_files.length > 0 && (
        <DiagnosticSection title={t('CodeGraph.unassigned')} count={unassigned_files.length}>
          {unassigned_files.map((file) => (
            <FileButton
              key={file}
              path={file}
              isSelected={file === selectedFile}
              onSelect={onSelect}
            />
          ))}
        </DiagnosticSection>
      )}

      {orphan_files.length > 0 && (
        <DiagnosticSection title={t('CodeGraph.orphans')} count={orphan_files.length}>
          {orphan_files.map((file) => (
            <FileButton
              key={file}
              path={file}
              isSelected={file === selectedFile}
              onSelect={onSelect}
            />
          ))}
        </DiagnosticSection>
      )}

      {hub_files.length > 0 && (
        <DiagnosticSection title={t('CodeGraph.hubs')} count={hub_files.length}>
          {hub_files.map((hub) => (
            <FileButton
              key={hub.path}
              path={hub.path}
              note={t('CodeGraph.hubNote', { in: hub.in_degree, out: hub.out_degree })}
              isSelected={hub.path === selectedFile}
              onSelect={onSelect}
            />
          ))}
        </DiagnosticSection>
      )}
    </div>
  );
}
