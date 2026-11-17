'use client';

import { buildGithubUrl } from '@/lib/code-graph/graph';
import { useTranslation } from '@/hooks/useTranslation';
import type { CodeGraph } from '@/types/codeGraph';

interface FileLinksProps {
  title: string;
  files: string[];
  onSelect: (file: string) => void;
}

function FileLinks({ title, files, onSelect }: FileLinksProps) {
  return (
    <div>
      <h4 className="mb-1 text-xs font-semibold text-gray-700">
        {title} ({files.length})
      </h4>
      <div className="max-h-48 overflow-y-auto">
        {files.map((file) => (
          <button
            key={file}
            type="button"
            onClick={() => onSelect(file)}
            className="block w-full rounded px-1 py-0.5 text-left font-mono text-xs break-all text-gray-700 hover:bg-gray-100"
          >
            {file}
          </button>
        ))}
      </div>
    </div>
  );
}

interface FileInspectorProps {
  codeGraph: CodeGraph;
  file: string | null;
  onSelect: (file: string) => void;
}

/** 선택한 파일의 심볼·import·GitHub 링크. 선택이 없으면 저장소의 기술 스택을 보여 준다. */
export default function FileInspector({ codeGraph, file, onSelect }: FileInspectorProps) {
  const { t } = useTranslation('CodeGraph');
  const node = codeGraph.graph.nodes.find((each) => each.id === file);

  if (!node) {
    return (
      <div className="flex min-w-0 flex-col gap-3 text-sm">
        <p className="text-xs text-gray-600">{t('CodeGraph.selectHint')}</p>
        <div>
          <h4 className="mb-1 text-xs font-semibold text-gray-700">{t('CodeGraph.techStack')}</h4>
          <ul className="flex flex-wrap gap-1">
            {codeGraph.tech_stack.map((tech) => (
              <li key={tech} className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-700">
                {tech}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const { edges } = codeGraph.graph;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div>
        <p className="font-mono text-xs font-semibold break-all text-gray-900">{node.id}</p>
        <p className="mt-1 text-xs text-gray-500">{t('CodeGraph.layer', { layer: node.layer })}</p>
        <a
          href={buildGithubUrl(codeGraph.repo, codeGraph.commit_sha, node.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-xs text-blue-700 underline"
        >
          {t('CodeGraph.openGithub')}
        </a>
      </div>

      <div>
        <h4 className="mb-1 text-xs font-semibold text-gray-700">
          {t('CodeGraph.symbols')} ({node.symbols.length})
        </h4>
        <ul className="max-h-48 overflow-y-auto font-mono text-xs break-all text-gray-700">
          {node.symbols.map((symbol, index) => (
            <li key={`${symbol}-${index}`} className="px-1 py-0.5">
              {symbol}
            </li>
          ))}
        </ul>
      </div>

      <FileLinks
        title={t('CodeGraph.imports')}
        files={edges.filter((edge) => edge.source === node.id).map((edge) => edge.target)}
        onSelect={onSelect}
      />
      <FileLinks
        title={t('CodeGraph.importedBy')}
        files={edges.filter((edge) => edge.target === node.id).map((edge) => edge.source)}
        onSelect={onSelect}
      />
    </div>
  );
}
