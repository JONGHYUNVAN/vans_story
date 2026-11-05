import { describe, it, expect } from 'vitest';
import type { CodeGraph, GraphEdge } from '@/types/codeGraph';
import {
  buildEgoChart,
  buildGithubUrl,
  buildLayerChart,
  collectEgoNetwork,
  isCodeGraphKey,
} from '@/lib/code-graph/graph';

function edge(
  source: string,
  target: string,
  status: GraphEdge['status'] = 'valid',
  kind: GraphEdge['kind'] = 'static',
): GraphEdge {
  return { source, target, status, kind };
}

// page → card → api → types, 그리고 layout → card
const EDGES = [
  edge('page.tsx', 'card.tsx'),
  edge('layout.tsx', 'card.tsx'),
  edge('card.tsx', 'api.ts'),
  edge('api.ts', 'types.ts'),
];

describe('collectEgoNetwork', () => {
  it('1-hop 은 직접 import 하는 파일과 직접 import 되는 파일만 고른다', () => {
    const ego = collectEgoNetwork(EDGES, 'card.tsx', 1);

    expect(ego.upstream.sort()).toEqual(['layout.tsx', 'page.tsx']);
    expect(ego.downstream).toEqual(['api.ts']);
    expect(ego.edges).toHaveLength(3);
  });

  it('hop 을 늘리면 간접 의존까지 넓어진다', () => {
    const ego = collectEgoNetwork(EDGES, 'card.tsx', 2);

    expect(ego.downstream).toEqual(['api.ts', 'types.ts']);
    expect(ego.edges).toHaveLength(4);
  });

  it('순환이 있어도 끝나고 중심 파일을 결과에 넣지 않으며 엣지를 중복하지 않는다', () => {
    const cycle = [edge('a.ts', 'b.ts'), edge('b.ts', 'a.ts')];

    const ego = collectEgoNetwork(cycle, 'a.ts', 3);

    expect(ego.upstream).toEqual(['b.ts']);
    expect(ego.downstream).toEqual(['b.ts']);
    expect(ego.edges).toHaveLength(2);
  });

  it('엣지가 없는 파일은 자기 자신만 남는다', () => {
    const ego = collectEgoNetwork(EDGES, 'orphan.ts', 3);

    expect(ego).toEqual({ center: 'orphan.ts', upstream: [], downstream: [], edges: [] });
  });
});

describe('buildEgoChart', () => {
  it('경로를 노드 id 로 쓰지 않아 Next.js 의 대괄호·괄호 경로를 그대로 라벨에 담는다', () => {
    const path = 'src/app/api/(server)/[id]/route.ts';
    const chart = buildEgoChart(collectEgoNetwork([edge(path, 'b.ts')], path, 1));

    expect(chart).toContain('n0["src/app/api/(server)/[id]<br/>route.ts"]:::center');
    expect(chart).toContain('n1["b.ts"]:::downstream');
    expect(chart).toContain('n0 --> n1');
  });

  it('라벨의 특수문자를 엔티티로 바꿔 mermaid 문법과 HTML 을 깨지 않는다', () => {
    const chart = buildEgoChart(collectEgoNetwork([], 'a"<img>&#.ts', 1));

    expect(chart).toContain('n0["a#34;#60;img#62;#38;#35;.ts"]');
  });

  it('위반 엣지만 선언 순서 번호로 빨갛게 칠한다', () => {
    const chart = buildEgoChart({
      center: 'a.ts',
      upstream: [],
      downstream: ['b.ts', 'c.ts'],
      edges: [edge('a.ts', 'b.ts'), edge('a.ts', 'c.ts', 'violation')],
    });

    expect(chart).toContain('linkStyle 1 stroke:#dc2626');
    expect(chart).not.toContain('linkStyle 0');
  });

  it('타입 import 는 점선, 타입으로만 어긴 위반은 주황으로 그린다', () => {
    const chart = buildEgoChart({
      center: 'a.ts',
      upstream: [],
      downstream: ['b.ts', 'c.ts'],
      edges: [edge('a.ts', 'b.ts', 'valid', 'type'), edge('a.ts', 'c.ts', 'violation', 'type')],
    });

    expect(chart).toContain('n0 -.-> n1');
    expect(chart).toContain('linkStyle 1 stroke:#d97706');
    expect(chart).not.toContain('#dc2626');
  });
});

describe('buildLayerChart', () => {
  const codeGraph = {
    layers: [
      { id: 'app', may_import: ['lib'], file_count: 2 },
      { id: 'lib', may_import: [], file_count: 1 },
    ],
    graph: {
      nodes: [
        { id: 'a1', layer: 'app' },
        { id: 'a2', layer: 'app' },
        { id: 'l1', layer: 'lib' },
        { id: 'main', layer: 'root' },
      ],
      edges: [
        edge('a1', 'a2'),
        edge('a1', 'l1'),
        edge('a2', 'l1'),
        edge('l1', 'a1', 'violation'),
        edge('main', 'a1'),
      ],
    },
  } as unknown as CodeGraph;

  it('레이어 쌍별로 건수를 합치고 같은 레이어 안의 import 는 빼며 root 도 그린다', () => {
    const chart = buildLayerChart(codeGraph);

    expect(chart).toContain('l0["app (2)"]');
    expect(chart).toContain('l2["root (1)"]');
    expect(chart).toContain('l0 -->|2| l1');
    expect(chart).toContain('l1 -->|1| l0');
    expect(chart).toContain('l2 -->|1| l0');
    expect(chart).not.toContain('l0 --> l0');
  });

  it('위반이 든 쌍만 빨갛게 칠한다', () => {
    const chart = buildLayerChart(codeGraph);

    expect(chart).toContain('linkStyle 1 stroke:#dc2626');
    expect(chart).not.toContain('linkStyle 0');
    expect(chart).not.toContain('linkStyle 2');
  });

  it('한 쌍에 실행 시 위반이 하나라도 있으면 빨강, 전부 타입이면 주황 점선이다', () => {
    const graph = (edges: GraphEdge[]) =>
      ({
        layers: [],
        graph: {
          nodes: [
            { id: 'a', layer: 'app' },
            { id: 'b', layer: 'lib' },
            { id: 'c', layer: 'lib' },
          ],
          edges,
        },
      }) as unknown as CodeGraph;

    const mixed = buildLayerChart(
      graph([edge('a', 'b', 'violation', 'type'), edge('a', 'c', 'violation', 'static')]),
    );
    expect(mixed).toContain('l0 -->|2| l1');
    expect(mixed).toContain('linkStyle 0 stroke:#dc2626');

    const typeOnly = buildLayerChart(
      graph([edge('a', 'b', 'violation', 'type'), edge('a', 'c', 'valid', 'type')]),
    );
    expect(typeOnly).toContain('l0 -.->|2| l1');
    expect(typeOnly).toContain('linkStyle 0 stroke:#d97706');
  });
});

describe('isCodeGraphKey', () => {
  it.each(['vans_story', 'vans-story', 'search'])('%s 는 통과한다', (value) => {
    expect(isCodeGraphKey(value)).toBe(true);
  });

  it.each(['..', '../secret', 'a/b', 'a%2Fb', 'a.b', ''])('%s 는 거른다', (value) => {
    expect(isCodeGraphKey(value)).toBe(false);
  });
});

describe('buildGithubUrl', () => {
  it('커밋에 고정하고 경로의 대괄호를 인코딩한다', () => {
    expect(buildGithubUrl('vans_story', 'abc', 'src/app/[id]/page.tsx')).toBe(
      'https://github.com/JONGHYUNVAN/vans_story/blob/abc/src/app/%5Bid%5D/page.tsx',
    );
  });
});
