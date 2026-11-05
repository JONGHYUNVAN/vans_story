import type { CodeGraph, GraphEdge } from '@/types/codeGraph';

const GITHUB_OWNER = 'JONGHYUNVAN';
const VIOLATION_LINK_STYLES = {
  runtime: 'stroke:#dc2626,stroke-width:2px,color:#dc2626',
  type: 'stroke:#d97706,stroke-width:2px,color:#d97706',
};

/** 선택한 파일과 N-hop 안의 파일들. 순환에 든 파일은 upstream·downstream 양쪽에 나온다. */
export interface EgoNetwork {
  center: string;
  upstream: string[];
  downstream: string[];
  edges: GraphEdge[];
}

/** BFF 가 백엔드 경로에 넣기 전에 저장소·흐름 키를 검사한다. 점과 슬래시를 막아 경로 이탈을 막는다. */
export function isCodeGraphKey(value: string): boolean {
  return /^[A-Za-z0-9_-]+$/.test(value);
}

export function buildGithubUrl(repo: string, commitSha: string, path: string): string {
  return `https://github.com/${GITHUB_OWNER}/${repo}/blob/${commitSha}/${encodeURI(path)}`;
}

function walk(edges: GraphEdge[], center: string, hops: number, isUpstream: boolean) {
  const reached = new Set([center]);
  const walked = new Set<GraphEdge>();
  let frontier = new Set([center]);

  for (let hop = 0; hop < hops && frontier.size > 0; hop += 1) {
    const next = new Set<string>();
    for (const edge of edges) {
      const [from, to] = isUpstream ? [edge.target, edge.source] : [edge.source, edge.target];
      if (!frontier.has(from)) continue;
      walked.add(edge);
      if (!reached.has(to)) {
        reached.add(to);
        next.add(to);
      }
    }
    frontier = next;
  }

  reached.delete(center);
  return { files: [...reached], edges: walked };
}

/**
 * 영향 반경을 계산한다. 엣지는 "source 가 target 을 import 한다"이므로
 * upstream 은 이 파일을 쓰는 쪽(바꾸면 깨지는 곳), downstream 은 이 파일이 쓰는 쪽이다.
 */
export function collectEgoNetwork(edges: GraphEdge[], center: string, hops: number): EgoNetwork {
  const upstream = walk(edges, center, hops, true);
  const downstream = walk(edges, center, hops, false);
  return {
    center,
    upstream: upstream.files,
    downstream: downstream.files,
    edges: [...new Set([...upstream.edges, ...downstream.edges])],
  };
}

// 라벨은 저장소 코드에서 온 값이고 MermaidDiagram 이 securityLevel loose 로 그리므로 특수문자를 엔티티로 바꾼다.
function escapeLabel(text: string): string {
  return text.replace(/[#"<>&]/g, (char) => `#${char.charCodeAt(0)};`);
}

function fileLabel(path: string): string {
  const slash = path.lastIndexOf('/');
  if (slash < 0) return escapeLabel(path);
  return `${escapeLabel(path.slice(0, slash))}<br/>${escapeLabel(path.slice(slash + 1))}`;
}

interface ChartEdge {
  from: string;
  to: string;
  label?: string;
  /** 실행 때 사라지는 import. 점선으로 그린다 */
  isTypeOnly: boolean;
  violation: keyof typeof VIOLATION_LINK_STYLES | null;
}

function violationOf(edge: GraphEdge): ChartEdge['violation'] {
  if (edge.status !== 'violation') return null;
  return edge.kind === 'type' ? 'type' : 'runtime';
}

function appendEdges(lines: string[], edges: ChartEdge[]): void {
  edges.forEach(({ from, to, label, isTypeOnly }) => {
    const arrow = isTypeOnly ? '-.->' : '-->';
    lines.push(label ? `  ${from} ${arrow}|${label}| ${to}` : `  ${from} ${arrow} ${to}`);
  });
  // linkStyle 번호는 위에서 선언한 엣지 순서다
  edges.forEach(({ violation }, index) => {
    if (violation) lines.push(`  linkStyle ${index} ${VIOLATION_LINK_STYLES[violation]}`);
  });
}

/** 선택한 파일 중심의 부분 그래프. 파일 경로는 mermaid 문법에 안 맞으므로 노드 id 는 번호를 쓴다. */
export function buildEgoChart(ego: EgoNetwork): string {
  const upstream = new Set(ego.upstream);
  const downstreamOnly = ego.downstream.filter((file) => !upstream.has(file));
  const classed = [
    [ego.center, 'center'],
    ...ego.upstream.map((file) => [file, 'upstream']),
    ...downstreamOnly.map((file) => [file, 'downstream']),
  ];
  const ids = new Map(classed.map(([file], index) => [file, `n${index}`]));

  const lines = [
    'flowchart LR',
    '  classDef center fill:#1d4ed8,stroke:#1e3a8a,color:#ffffff',
    '  classDef upstream fill:#ffedd5,stroke:#ea580c,color:#7c2d12',
    '  classDef downstream fill:#dbeafe,stroke:#2563eb,color:#1e3a8a',
    ...classed.map(([file, kind]) => `  ${ids.get(file)}["${fileLabel(file)}"]:::${kind}`),
  ];
  appendEdges(
    lines,
    ego.edges.map((edge) => ({
      from: ids.get(edge.source) ?? '',
      to: ids.get(edge.target) ?? '',
      isTypeOnly: edge.kind === 'type',
      violation: violationOf(edge),
    })),
  );
  return lines.join('\n');
}

/**
 * 레이어 사이 import 건수 요약. 선언 순서대로 그린다.
 * 실행 시 위반이 있는 쌍은 빨강, 타입으로만 어긴 쌍은 주황, 전부 타입 import 인 쌍은 점선이다.
 */
export function buildLayerChart(codeGraph: CodeGraph): string {
  const { nodes, edges } = codeGraph.graph;
  const layerOf = new Map(nodes.map((node) => [node.id, node.layer]));
  const fileCounts = new Map<string, number>();
  nodes.forEach((node) => fileCounts.set(node.layer, (fileCounts.get(node.layer) ?? 0) + 1));

  const layerIds = [
    ...new Set([...codeGraph.layers.map((layer) => layer.id), ...fileCounts.keys()]),
  ];
  const ids = new Map(layerIds.map((layer, index) => [layer, `l${index}`]));

  const pairs = new Map<string, ChartEdge & { count: number }>();
  for (const edge of edges) {
    const from = layerOf.get(edge.source);
    const to = layerOf.get(edge.target);
    if (!from || !to || from === to) continue;
    const key = `${from}\n${to}`;
    const pair = pairs.get(key) ?? { from, to, count: 0, isTypeOnly: true, violation: null };
    pair.count += 1;
    pair.isTypeOnly &&= edge.kind === 'type';
    if (pair.violation !== 'runtime') pair.violation = violationOf(edge) ?? pair.violation;
    pairs.set(key, pair);
  }

  const lines = [
    'flowchart TD',
    ...layerIds.map(
      (layer) => `  ${ids.get(layer)}["${escapeLabel(layer)} (${fileCounts.get(layer) ?? 0})"]`,
    ),
  ];
  appendEdges(
    lines,
    [...pairs.values()].map((pair) => ({
      ...pair,
      from: ids.get(pair.from) ?? '',
      to: ids.get(pair.to) ?? '',
      label: String(pair.count),
    })),
  );
  return lines.join('\n');
}
