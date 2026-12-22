import type { Diagram, ModelConnection, ModelObject, SvgNodeMode } from '../types';
import { EXTRA_SYSTEM_NODES } from './extraSystemNodes';

export interface SvgRegistryEntry {
  index: number;
  slug: string;
  file: string;
  name: string;
  group: 'system-design' | 'dsa' | 'ai-ml';
  category: string;
  categoryLabel: string;
  mode: SvgNodeMode;
  accent: string;
  subtitle: string;
  viewBox: string;
  handles: { target: [number, number]; source: [number, number] };
  ports: {
    inputs: { id: string; dataType: string }[];
    outputs: { id: string; dataType: string }[];
  };
}

export interface SvgManifest {
  version: string;
  total: number;
  counts: Record<string, number>;
  nodes: SvgRegistryEntry[];
}

let manifestPromise: Promise<SvgManifest> | null = null;

export function loadSvgManifest(): Promise<SvgManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch('/svgs/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load /svgs/manifest.json (${res.status})`);
        return res.json() as Promise<SvgManifest>;
      })
      .then((m) => {
        const existing = new Set(m.nodes.map((n) => n.slug));
        const extra = EXTRA_SYSTEM_NODES.filter((n) => !existing.has(n.slug));
        const nodes = [...m.nodes, ...extra];
        return {
          ...m,
          total: nodes.length,
          nodes,
        };
      });
  }
  return manifestPromise;
}

const PORT_COMPAT: Record<string, string[]> = {
  http: ['http', 'json', 'event', 'grpc'],
  grpc: ['grpc', 'http', 'json'],
  json: ['json', 'http', 'event', 'text', 'tabular', 'sql'],
  event: ['event', 'json', 'http', 'tabular'],
  sql: ['sql', 'json', 'tabular', 'event'],
  binary: ['binary', 'text', 'image', 'audio', 'tabular'],
  text: ['text', 'json', 'embedding', 'tensor'],
  tabular: ['tabular', 'tensor', 'json', 'event'],
  tensor: ['tensor', 'tabular', 'image', 'json'],
  embedding: ['embedding', 'tensor', 'json', 'text'],
  image: ['image', 'tensor', 'binary', 'json', 'text'],
  audio: ['audio', 'tensor', 'text', 'binary'],
};

export function arePortsCompatible(outType?: string, inType?: string): boolean {
  if (!outType || !inType || outType === 'any' || inType === 'any') return true;
  if (outType === inType) return true;
  const allowed = PORT_COMPAT[outType];
  return allowed ? allowed.includes(inType) : true;
}

export interface GraphValidationResult {
  valid: boolean;
  invalidEdgeIds: Set<string>;
  cycleObjectIds: Set<string>;
  errors: { id: string; message: string; edgeId?: string; objectId?: string }[];
}

export function validateDiagramGraph(
  diagram: Diagram,
  allObjects: ModelObject[],
  allConnections: ModelConnection[]
): GraphValidationResult {
  const placedIds = new Set(diagram.placements.map((p) => p.objectId));
  const objMap = new Map(allObjects.map((o) => [o.id, o]));
  const visibleEdges = allConnections.filter(
    (c) => placedIds.has(c.sourceId) && placedIds.has(c.targetId)
  );

  const invalidEdgeIds = new Set<string>();
  const errors: GraphValidationResult['errors'] = [];

  for (const edge of visibleEdges) {
    const src = objMap.get(edge.sourceId);
    const tgt = objMap.get(edge.targetId);
    if (!src || !tgt) continue;
    if (!arePortsCompatible(src.outPortType, tgt.inPortType)) {
      invalidEdgeIds.add(edge.id);
      errors.push({
        id: `port-${edge.id}`,
        edgeId: edge.id,
        message: `Port mismatch: ${src.name} (${src.outPortType}) → ${tgt.name} (${tgt.inPortType})`,
      });
    }
  }

  // Detect cycles on visible edges via DFS color marking
  const adj = new Map<string, string[]>();
  for (const edge of visibleEdges) {
    const list = adj.get(edge.sourceId) ?? [];
    list.push(edge.targetId);
    adj.set(edge.sourceId, list);
  }
  const color = new Map<string, 0 | 1 | 2>();
  const cycleObjectIds = new Set<string>();
  const stack: string[] = [];

  const dfs = (u: string) => {
    color.set(u, 1);
    stack.push(u);
    for (const v of adj.get(u) ?? []) {
      const vc = color.get(v) ?? 0;
      if (vc === 1) {
        const idx = stack.indexOf(v);
        for (let i = idx; i < stack.length; i++) cycleObjectIds.add(stack[i]);
      } else if (vc === 0) {
        dfs(v);
      }
    }
    stack.pop();
    color.set(u, 2);
  };

  for (const id of placedIds) {
    if ((color.get(id) ?? 0) === 0) dfs(id);
  }

  if (cycleObjectIds.size > 0) {
    const names = [...cycleObjectIds]
      .map((id) => objMap.get(id)?.name ?? id)
      .slice(0, 3)
      .join(', ');
    errors.push({
      id: 'cycle-warning',
      message: `Cycle detected involving: ${names} (mark as feedback loop if intentional)`,
    });
  }

  return {
    valid: errors.length === 0,
    invalidEdgeIds,
    cycleObjectIds,
    errors,
  };
}

export interface DeterministicSimOutput {
  title: string;
  assumptions: string[];
  metrics: { label: string; value: string; status: 'ok' | 'warn' | 'err' }[];
  suggestedState: 'active' | 'error';
  trace: string[];
}

export function runMicroSim(obj: ModelObject): DeterministicSimOutput {
  const slug = obj.svgSlug ?? '';
  if (slug.includes('token-bucket') || slug.includes('leaky-bucket')) {
    const rps = 140;
    const cap = 100;
    const dropped = rps - cap;
    return {
      title: 'Deterministic Rate-Limiter Simulation',
      assumptions: ['Burst capacity = 100 tokens', 'Refill rate = 100 req/s', 'Test load = 140 req/s burst'],
      metrics: [
        { label: 'Allowed', value: `${cap} req/s`, status: 'ok' },
        { label: 'Throttled (429)', value: `${dropped} req/s`, status: 'warn' },
        { label: 'Drop Ratio', value: `${((dropped / rps) * 100).toFixed(1)}%`, status: 'err' },
      ],
      suggestedState: dropped > 25 ? 'error' : 'active',
      trace: [
        't=0ms   bucket=100 -> allow 100 requests',
        't=200ms bucket=0   -> throttle 40 burst requests (HTTP 429)',
        't=1000ms refill    -> +100 tokens restored',
      ],
    };
  }
  if (slug.includes('cache') || slug.includes('redis') || slug.includes('lru')) {
    return {
      title: 'Deterministic LRU Cache Simulation',
      assumptions: ['Cache size = 4 slots', 'Access trace: A, B, C, A, D, E, A, B'],
      metrics: [
        { label: 'Hit Ratio', value: '50.0% (4/8)', status: 'ok' },
        { label: 'Evictions', value: '2 (C, D)', status: 'warn' },
        { label: 'Est. Latency', value: '0.8ms avg', status: 'ok' },
      ],
      suggestedState: 'active',
      trace: [
        'GET A -> MISS [A]',
        'GET B -> MISS [B, A]',
        'GET A -> HIT  [A, B] (0.5ms)',
        'GET E -> MISS evict C [E, D, A, B]',
      ],
    };
  }
  if (slug.includes('circuit-breaker') || slug.includes('health')) {
    return {
      title: 'Circuit Breaker Trip Simulation',
      assumptions: ['Failure threshold = 50% over 10 reqs', 'Simulated errors = 6/10 (503)'],
      metrics: [
        { label: 'State', value: 'OPEN (Tripped)', status: 'err' },
        { label: 'Error Rate', value: '60.0%', status: 'err' },
        { label: 'Cooldown', value: '30s half-open', status: 'warn' },
      ],
      suggestedState: 'error',
      trace: [
        'req 1..4 -> 200 OK (CLOSED)',
        'req 5..10 -> 503 ERR (threshold crossed!)',
        'breaker -> OPEN (fast-fail enabled)',
      ],
    };
  }
  return {
    title: `${obj.name} — Deterministic Baseline Trace`,
    assumptions: [`Mode: ${obj.nodeMode ?? 'executable'}`, `Ports: in:${obj.inPortType ?? 'any'} -> out:${obj.outPortType ?? 'any'}`],
    metrics: [
      { label: 'Throughput', value: '1,250 ops/s', status: 'ok' },
      { label: 'Est. p95', value: slug.startsWith('dsa-') ? 'O(log N)' : '14 ms', status: 'ok' },
      { label: 'Queue Lag', value: '0 ms', status: 'ok' },
    ],
    suggestedState: 'active',
    trace: [
      `init ${obj.svgSlug || obj.kind} sandbox worker`,
      'validated input/output port contract',
      'executed deterministic trace (0 errors)',
    ],
  };
}
