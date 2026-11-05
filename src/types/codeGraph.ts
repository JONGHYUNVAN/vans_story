/** 코드 그래프 API 응답. 원본은 vans_devblog_fastapi `app/schemas/code_graph.py` 다. */

export interface CodeGraphSummary {
  repo: string;
  commit_sha: string;
  analyzed_at: string;
  violation_count: number;
  type_only_violation_count: number;
  cycle_count: number;
  orphan_count: number;
  hub_count: number;
}

export interface GraphLayer {
  id: string;
  may_import: string[];
  file_count: number;
}

export interface LayerViolation {
  source: string;
  target: string;
  from_layer: string;
  to_layer: string;
  type_only: boolean;
}

export interface HubFile {
  path: string;
  in_degree: number;
  out_degree: number;
  symbol_count: number;
}

export interface GraphDiagnostics {
  layer_violations: LayerViolation[];
  cycles: string[][];
  cycle_groups: string[][];
  type_only_cycle_groups: string[][];
  orphan_files: string[];
  hub_files: HubFile[];
  unassigned_files: string[];
}

export interface GraphNode {
  id: string;
  layer: string;
  symbols: string[];
  in_degree: number;
  out_degree: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  status: 'valid' | 'violation';
  kind: 'static' | 'dynamic' | 'type';
}

export interface CodeGraph {
  repo: string;
  commit_sha: string;
  analyzed_at: string;
  tech_stack: string[];
  layers: GraphLayer[];
  diagnostics: GraphDiagnostics;
  graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
}

export interface FlowHop {
  caller: string;
  callee: string;
  http_method: string;
  path: string;
  request_schema: string | null;
  response_schema: string | null;
  call_sites: string[];
  status: 'matched' | 'missing' | 'unknown';
  verified: boolean;
}

export interface CodeGraphFlow {
  flow: string;
  title: string;
  hops: FlowHop[];
  mermaid: string;
}
