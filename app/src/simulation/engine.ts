import type {
  Diagram,
  ModelConnection,
  ModelObject,
  NodeSimConfig,
  SvgRuntimeState,
} from '../types';

export type TrafficPatternId =
  | 'steady'
  | 'ramp_up'
  | 'spike_burst'
  | 'diurnal_wave'
  | 'thundering_herd';

export type PayloadSizeId = '1kb' | '50kb' | '2mb';

export interface SimRequestProfile {
  pattern: TrafficPatternId;
  readRatio: number; // 0..100 (% reads vs writes)
  payloadSize: PayloadSizeId;
}

export const TRAFFIC_PATTERNS: {
  id: TrafficPatternId;
  label: string;
  peakFactor: number;
  curve: number[];
  description: string;
}[] = [
  {
    id: 'steady',
    label: 'Steady',
    peakFactor: 1.0,
    curve: [0.95, 1.0, 0.98, 1.02, 1.0, 0.99, 1.01, 1.0, 0.97, 1.0, 1.02, 0.99],
    description: 'Constant uniform traffic across the entire test window.',
  },
  {
    id: 'ramp_up',
    label: 'Ramp-Up',
    peakFactor: 1.25,
    curve: [0.15, 0.25, 0.35, 0.48, 0.6, 0.72, 0.85, 0.95, 1.05, 1.15, 1.22, 1.25],
    description: 'Gradual traffic growth to identify the exact breaking point.',
  },
  {
    id: 'spike_burst',
    label: 'Spike Burst',
    peakFactor: 1.85,
    curve: [0.35, 0.38, 0.42, 1.85, 1.6, 0.7, 0.42, 0.4, 1.4, 0.95, 0.45, 0.4],
    description: 'Sudden flash-sale bursts hitting caches, queues, and rate limiters.',
  },
  {
    id: 'diurnal_wave',
    label: 'Daily Wave',
    peakFactor: 1.35,
    curve: [0.3, 0.45, 0.7, 0.95, 1.2, 1.35, 1.25, 1.05, 0.9, 1.1, 0.8, 0.4],
    description: 'Smooth day/night active user wave simulating real production cycles.',
  },
  {
    id: 'thundering_herd',
    label: 'Thundering Herd',
    peakFactor: 2.2,
    curve: [0.25, 0.28, 2.2, 2.0, 1.4, 0.6, 0.3, 0.28, 2.1, 1.5, 0.65, 0.35],
    description: 'Simultaneous retry storm when caches expire or clients reconnect.',
  },
];

export const PAYLOAD_SIZES: { id: PayloadSizeId; label: string; latencyFactor: number; capFactor: number }[] = [
  { id: '1kb', label: '1 KB JSON', latencyFactor: 1.0, capFactor: 1.0 },
  { id: '50kb', label: '50 KB Media', latencyFactor: 1.45, capFactor: 0.72 },
  { id: '2mb', label: '2 MB Upload', latencyFactor: 2.6, capFactor: 0.38 },
];

export const DEFAULT_REQUEST_PROFILE: SimRequestProfile = {
  pattern: 'steady',
  readRatio: 80,
  payloadSize: '1kb',
};

export interface TimelinePoint {
  t: string;
  rps: number;
  latencyMs: number;
  errors: number;
}

export type SimScenarioId =
  | 'normal'
  | 'users_1k'
  | 'flash_spike'
  | 'cache_failure'
  | 'db_crash'
  | 'ddos_flood';

export interface SimScenarioMeta {
  id: SimScenarioId;
  label: string;
  shortLabel: string;
  defaultUsers: number;
  description: string;
}

export const SIM_SCENARIOS: SimScenarioMeta[] = [
  {
    id: 'normal',
    label: 'Baseline Traffic',
    shortLabel: 'Normal',
    defaultUsers: 250,
    description: 'Steady-state production traffic to verify latency and flow.',
  },
  {
    id: 'users_1k',
    label: '1,000 Concurrent Users',
    shortLabel: '1K Users',
    defaultUsers: 1000,
    description: 'Tests whether your current replicas, cache, and DB handle 1K users without crashing.',
  },
  {
    id: 'flash_spike',
    label: 'Flash Sale Spike (10K)',
    shortLabel: '10K Spike',
    defaultUsers: 10000,
    description: 'Sudden 10x traffic surge to test rate limiters, queues, and autoscaling.',
  },
  {
    id: 'cache_failure',
    label: 'Cache Outage (Stampede)',
    shortLabel: 'Cache Down',
    defaultUsers: 1500,
    description: 'Disables cache/CDN nodes (0% hit rate) to expose DB thundering-herd crashes.',
  },
  {
    id: 'db_crash',
    label: 'Database Crash (Chaos)',
    shortLabel: 'DB Crash',
    defaultUsers: 1000,
    description: 'Takes down primary DB nodes to check blast radius & circuit breaker protection.',
  },
  {
    id: 'ddos_flood',
    label: 'DDoS / Bot Flood (25K)',
    shortLabel: 'DDoS 25K',
    defaultUsers: 25000,
    description: 'Malicious traffic flood testing WAF, CDN edge absorption, and Rate Limiter shedding.',
  },
];

export type NodeHealthStatus =
  | 'healthy'
  | 'warning'
  | 'overloaded'
  | 'crashed'
  | 'circuit_open'
  | 'shedding'
  | 'offline';

export interface NodeSimResult {
  objectId: string;
  name: string;
  role: string;
  incomingRps: number;
  processedRps: number;
  droppedRps: number;
  effectiveCapacityRps: number;
  utilizationPct: number;
  latencyMs: number;
  p95LatencyMs: number;
  errorRatePct: number;
  status: NodeHealthStatus;
  suggestedState: SvgRuntimeState;
  monthlyCostUsd: number;
  note?: string;
}

export interface EdgeSimResult {
  connectionId: string;
  sourceId: string;
  targetId: string;
  rps: number;
  status: 'healthy' | 'warning' | 'overloaded' | 'offline';
}

export interface AuditFinding {
  id: string;
  severity: 'critical' | 'warning' | 'good';
  title: string;
  detail: string;
  targetObjectId?: string;
  fixAction?: {
    label: string;
    objectId: string;
    patch: Partial<NodeSimConfig>;
  };
}

export interface SimTraceLine {
  step: number;
  level: 'info' | 'warn' | 'error' | 'ok';
  message: string;
}

export interface SimulationResult {
  scenarioId: SimScenarioId;
  totalUsers: number;
  verdict: 'PASS' | 'DEGRADED' | 'CRASHED';
  availabilityPct: number;
  throughputRps: number;
  droppedRps: number;
  errorRatePct: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  monthlyCostUsd: number;
  crashedCount: number;
  warningCount: number;
  healthyCount: number;
  nodeResults: Record<string, NodeSimResult>;
  edgeResults: Record<string, EdgeSimResult>;
  findings: AuditFinding[];
  trace: SimTraceLine[];
  timeline: TimelinePoint[];
  requestProfile: SimRequestProfile;
  peakRps: number;
  ranAt: string;
}

type NodeRole =
  | 'cdn'
  | 'waf'
  | 'lb'
  | 'gateway'
  | 'rate_limiter'
  | 'auth'
  | 'cache'
  | 'queue'
  | 'circuit_breaker'
  | 'database'
  | 'vector_db'
  | 'storage'
  | 'search'
  | 'llm'
  | 'chunker'
  | 'embedder'
  | 'reranker'
  | 'agent_router'
  | 'service'
  | 'monitoring'
  | 'client';

export function detectRagAgentBotRole(
  obj: ModelObject
): 'chunker' | 'embedder' | 'reranker' | 'retriever' | 'agent_router' | 'generator' | null {
  if (obj.registryGroup === 'dsa') return null;
  const s = `${obj.svgSlug ?? ''} ${obj.name} ${obj.registryCategory ?? ''}`.toLowerCase();
  if (/(rerank|cross.?encoder|ms.?marco)/.test(s)) return 'reranker';
  if (/(chunk|text.?split|ingest|transcript|pdf.?parse)/.test(s)) return 'chunker';
  if (/(embed|bge.?small|sentence.?transform|vectoriz)/.test(s)) return 'embedder';
  if (/(vector|chroma|qdrant|pinecone|weaviate|milvus|faiss|retriev)/.test(s)) return 'retriever';
  if (/(agent.?rout|agent.?core|agentic|tool.?call|function.?call|react.?loop|safety.?gate|eval.?gate|guardrail|leakage|toxicity|\bmcp\b)/.test(s)) {
    return 'agent_router';
  }
  if (/(llm.?model|llm.?foundation|llm.?gen|grounded.?gen|rag.?gen|rag.?answer|claude|gemini|\bgpt\b)/.test(s)) {
    return 'generator';
  }
  return null;
}

function detectNodeRole(obj: ModelObject): NodeRole {
  const ragRole = detectRagAgentBotRole(obj);
  if (ragRole === 'chunker') return 'chunker';
  if (ragRole === 'embedder') return 'embedder';
  if (ragRole === 'reranker') return 'reranker';
  if (ragRole === 'retriever') return 'vector_db';
  if (ragRole === 'agent_router') return 'agent_router';
  if (ragRole === 'generator') return 'llm';

  const s = `${obj.svgSlug ?? ''} ${obj.name} ${obj.registryCategory ?? ''} ${obj.kind}`.toLowerCase();
  if (/(cdn|edge|cloudflare|fastly)/.test(s)) return 'cdn';
  if (/(waf|firewall|ddos|shield)/.test(s)) return 'waf';
  if (/(load.?balanc|\blb\b|reverse.?proxy|ingress)/.test(s)) return 'lb';
  if (/(rate.?limit|throttl|token.?bucket|leaky.?bucket|quota)/.test(s)) return 'rate_limiter';
  if (/(circuit.?break|bulkhead)/.test(s)) return 'circuit_breaker';
  if (/(auth|oauth|jwt|oidc|sso|iam)/.test(s)) return 'auth';
  if (/(gateway|api.?gateway|kong|envoy|graphql|rest|grpc)/.test(s)) return 'gateway';
  if (/(cache|redis|memcache)/.test(s)) return 'cache';
  if (/(kafka|rabbit|sqs|sns|queue|broker|pubsub|pub.?sub|dlq|dead.?letter|stream|event)/.test(s)) return 'queue';
  if (/(vector|qdrant|pinecone|weaviate|milvus|faiss|chroma)/.test(s)) return 'vector_db';
  if (/(database|postgres|mysql|mongo|sql|dynamo|cassandra|spanner|sqlite)/.test(s)) return 'database';
  if (/(storage|s3|blob|bucket|hdfs)/.test(s)) return 'storage';
  if (/(search|elastic|solr|opensearch)/.test(s)) return 'search';
  if (/(llm|gpt|claude|gemini|transformer|rag|agent|model|inference|bot)/.test(s)) return 'llm';
  if (/(monitor|metric|log|trace|observ|prometh|grafana|alert|apm)/.test(s)) return 'monitoring';
  if (/(person|client|user|reader|author|browser|mobile)/.test(s)) return 'client';
  return 'service';
}

export function getDefaultSimConfig(obj: ModelObject): NodeSimConfig {
  const role = detectNodeRole(obj);
  switch (role) {
    case 'cdn':
      return { capacityRps: 60000, replicas: 4, baseLatencyMs: 6, cacheHitRate: 0.65, autoScale: true };
    case 'waf':
      return { capacityRps: 35000, replicas: 2, baseLatencyMs: 4, autoScale: true };
    case 'lb':
      return { capacityRps: 25000, replicas: 2, baseLatencyMs: 3, autoScale: true };
    case 'rate_limiter':
      return { capacityRps: 8000, replicas: 2, baseLatencyMs: 2, autoScale: false };
    case 'gateway':
      return { capacityRps: 6000, replicas: 2, baseLatencyMs: 8, autoScale: false };
    case 'auth':
      return { capacityRps: 3500, replicas: 2, baseLatencyMs: 14, autoScale: false };
    case 'cache':
      return { capacityRps: 18000, replicas: 2, baseLatencyMs: 2, cacheHitRate: 0.8, autoScale: false };
    case 'queue':
      return { capacityRps: 30000, replicas: 3, baseLatencyMs: 5, autoScale: true };
    case 'circuit_breaker':
      return { capacityRps: 15000, replicas: 1, baseLatencyMs: 1, autoScale: true };
    case 'database':
      return { capacityRps: 500, replicas: 1, baseLatencyMs: 18, autoScale: false };
    case 'vector_db':
      return { capacityRps: 750, replicas: 2, baseLatencyMs: 24, autoScale: false };
    case 'chunker':
      return { capacityRps: 950, replicas: 2, baseLatencyMs: 14, autoScale: true };
    case 'embedder':
      return { capacityRps: 420, replicas: 2, baseLatencyMs: 38, autoScale: true };
    case 'reranker':
      return { capacityRps: 320, replicas: 2, baseLatencyMs: 65, autoScale: true };
    case 'agent_router':
      return { capacityRps: 650, replicas: 2, baseLatencyMs: 28, autoScale: true };
    case 'storage':
      return { capacityRps: 12000, replicas: 3, baseLatencyMs: 22, autoScale: true };
    case 'search':
      return { capacityRps: 2000, replicas: 2, baseLatencyMs: 15, autoScale: false };
    case 'llm':
      return { capacityRps: 180, replicas: 2, baseLatencyMs: 240, autoScale: true };
    case 'monitoring':
      return { capacityRps: 50000, replicas: 2, baseLatencyMs: 2, autoScale: true };
    case 'client':
      return { capacityRps: 50000, replicas: 1, baseLatencyMs: 5, autoScale: true };
    case 'service':
    default:
      return { capacityRps: 900, replicas: 1, baseLatencyMs: 16, autoScale: false };
  }
}

function estimateNodeMonthlyCost(role: NodeRole, cfg: NodeSimConfig): number {
  const unit: Record<NodeRole, number> = {
    cdn: 45,
    waf: 35,
    lb: 28,
    rate_limiter: 18,
    gateway: 38,
    auth: 42,
    cache: 65,
    queue: 55,
    circuit_breaker: 0,
    database: 140,
    vector_db: 180,
    chunker: 48,
    embedder: 110,
    reranker: 135,
    agent_router: 68,
    storage: 25,
    search: 120,
    llm: 380,
    monitoring: 40,
    client: 0,
    service: 58,
  };
  return unit[role] * Math.max(1, cfg.replicas);
}

export function runArchitectureSimulation(
  diagram: Diagram,
  allObjects: ModelObject[],
  allConnections: ModelConnection[],
  scenarioId: SimScenarioId,
  totalUsers: number,
  requestProfile: SimRequestProfile = DEFAULT_REQUEST_PROFILE
): SimulationResult {
  const placedIds = new Set(diagram.placements.map((p) => p.objectId));
  const nodes = allObjects.filter((o) => placedIds.has(o.id) && o.kind !== 'group');
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const edges = allConnections.filter(
    (c) => placedIds.has(c.sourceId) && placedIds.has(c.targetId) && nodeMap.has(c.sourceId) && nodeMap.has(c.targetId)
  );

  const incomingEdges = new Map<string, ModelConnection[]>();
  const outgoingEdges = new Map<string, ModelConnection[]>();
  nodes.forEach((n) => {
    incomingEdges.set(n.id, []);
    outgoingEdges.set(n.id, []);
  });
  edges.forEach((e) => {
    incomingEdges.get(e.targetId)?.push(e);
    outgoingEdges.get(e.sourceId)?.push(e);
  });

  // Determine entry nodes (roots with 0 incoming edges, fallback to first node)
  let roots = nodes.filter((n) => (incomingEdges.get(n.id)?.length ?? 0) === 0);
  if (roots.length === 0 && nodes.length > 0) {
    roots = [nodes[0]];
  }

  // BFS topological-ish ordering with cycle guard
  const order: string[] = [];
  const visited = new Set<string>();
  const queue: string[] = roots.map((r) => r.id);
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    order.push(id);
    for (const edge of outgoingEdges.get(id) ?? []) {
      if (!visited.has(edge.targetId)) queue.push(edge.targetId);
    }
  }
  nodes.forEach((n) => {
    if (!visited.has(n.id)) order.push(n.id);
  });

  // Seed incoming RPS at root nodes using Request Pattern + Payload Size + Scenario
  const patternMeta =
    TRAFFIC_PATTERNS.find((p) => p.id === requestProfile.pattern) ?? TRAFFIC_PATTERNS[0];
  const payloadMeta =
    PAYLOAD_SIZES.find((p) => p.id === requestProfile.payloadSize) ?? PAYLOAD_SIZES[0];
  const scenarioMultiplier =
    scenarioId === 'flash_spike' ? 1.35 : scenarioId === 'ddos_flood' ? 1.6 : 1.0;
  const totalIncomingRps = Math.round(totalUsers * scenarioMultiplier * patternMeta.peakFactor);
  const incomingRpsByNode = new Map<string, number>();
  nodes.forEach((n) => incomingRpsByNode.set(n.id, 0));

  const rootShare = roots.length > 0 ? totalIncomingRps / roots.length : 0;
  roots.forEach((r) => incomingRpsByNode.set(r.id, rootShare));

  const nodeResults: Record<string, NodeSimResult> = {};
  const edgeResults: Record<string, EdgeSimResult> = {};
  const trace: SimTraceLine[] = [];
  let step = 1;

  const pushTrace = (level: SimTraceLine['level'], message: string) => {
    trace.push({ step: step++, level, message });
  };

  pushTrace(
    'info',
    `Starting "${SIM_SCENARIOS.find((s) => s.id === scenarioId)?.label ?? scenarioId}" · Pattern: ${patternMeta.label} (${requestProfile.readRatio}%R/${100 - requestProfile.readRatio}%W, ${payloadMeta.label}) — ${totalUsers.toLocaleString()} users (peak ~${totalIncomingRps.toLocaleString()} RPS).`
  );

  // Check if any node is disabled by scenario chaos injection
  const forcedOfflineIds = new Set<string>();
  nodes.forEach((n) => {
    const role = detectNodeRole(n);
    if (n.runtimeState === 'off') forcedOfflineIds.add(n.id);
    if (scenarioId === 'cache_failure' && (role === 'cache' || role === 'cdn')) {
      forcedOfflineIds.add(n.id);
    }
    if (scenarioId === 'db_crash' && role === 'database') {
      forcedOfflineIds.add(n.id);
    }
  });

  let totalCostUsd = 0;

  for (const id of order) {
    const obj = nodeMap.get(id)!;
    const role = detectNodeRole(obj);
    const cfg: NodeSimConfig = { ...getDefaultSimConfig(obj), ...(obj.simConfig ?? {}) };
    const isRagAgent = detectRagAgentBotRole(obj) !== null;
    const isDesignOnly =
      !isRagAgent &&
      (obj.registryGroup === 'ai-ml' ||
        obj.nodeMode === 'design_only' ||
        obj.registryGroup === 'dsa');
    const rawIn = Math.round(incomingRpsByNode.get(id) ?? 0);
    const outEdges = outgoingEdges.get(id) ?? [];

    if (isDesignOnly) {
      nodeResults[id] = {
        objectId: id,
        name: obj.name,
        role,
        incomingRps: rawIn,
        processedRps: rawIn,
        droppedRps: 0,
        effectiveCapacityRps: rawIn,
        utilizationPct: 0,
        latencyMs: 0,
        p95LatencyMs: 0,
        errorRatePct: 0,
        status: 'healthy',
        suggestedState: 'active',
        monthlyCostUsd: 0,
        note: 'Skipped (design-only reference node).',
      };
      if (outEdges.length > 0) {
        const share = rawIn / outEdges.length;
        for (const e of outEdges) {
          incomingRpsByNode.set(e.targetId, (incomingRpsByNode.get(e.targetId) ?? 0) + share);
          edgeResults[e.id] = {
            connectionId: e.id,
            sourceId: e.sourceId,
            targetId: e.targetId,
            rps: Math.round(share),
            status: 'healthy',
          };
        }
      }
      continue;
    }

    totalCostUsd += estimateNodeMonthlyCost(role, cfg);

    const autoScaleBoost = cfg.autoScale ? 3.2 : 1.0;
    const effectiveCap = Math.round(
      cfg.capacityRps * Math.max(1, cfg.replicas) * autoScaleBoost * payloadMeta.capFactor
    );
    const isOffline = forcedOfflineIds.has(id);

    let processed = 0;
    let dropped = 0;
    let status: NodeHealthStatus = 'healthy';
    let note: string | undefined;
    let util = effectiveCap > 0 ? (rawIn / effectiveCap) * 100 : 0;
    let latencyMs = Math.round(cfg.baseLatencyMs * payloadMeta.latencyFactor);
    let errorRatePct = 0;

    if (isOffline) {
      status = 'offline';
      dropped = rawIn;
      processed = 0;
      util = 0;
      latencyMs = 0;
      errorRatePct = rawIn > 0 ? 100 : 0;
      note =
        scenarioId === 'cache_failure' && (role === 'cache' || role === 'cdn')
          ? 'Cache offline — 100% miss rate (stampede)'
          : scenarioId === 'db_crash' && role === 'database'
          ? 'Primary DB killed (chaos)'
          : 'Node turned OFF';
      if (rawIn > 0) {
        pushTrace('error', `${obj.name} is OFFLINE — ${rawIn.toLocaleString()} RPS failed (${note}).`);
      }
    } else if (role === 'rate_limiter' && rawIn > effectiveCap) {
      // Rate limiter cleanly sheds excess load instead of crashing
      processed = effectiveCap;
      dropped = rawIn - effectiveCap;
      util = 98;
      latencyMs = cfg.baseLatencyMs + 3;
      errorRatePct = Number(((dropped / Math.max(1, rawIn)) * 100).toFixed(1));
      status = 'shedding';
      note = `Rate limiting: shedding ${dropped.toLocaleString()} excess RPS (HTTP 429)`;
      pushTrace(
        'warn',
        `${obj.name} shed ${dropped.toLocaleString()} RPS cleanly (429 Too Many Requests) to protect backends.`
      );
    } else if (util >= 100) {
      // Node is overloaded / crashed!
      processed = Math.round(effectiveCap * 0.72); // thrashing degradation
      dropped = Math.max(0, rawIn - processed);
      latencyMs = Math.round(cfg.baseLatencyMs * Math.min(28, 3 + util / 22));
      errorRatePct = Number(Math.min(99.5, (dropped / Math.max(1, rawIn)) * 100).toFixed(1));
      status = util >= 125 ? 'crashed' : 'overloaded';
      note = `${Math.round(util)}% capacity (${rawIn.toLocaleString()}/${effectiveCap.toLocaleString()} RPS)`;
      pushTrace(
        'error',
        `${obj.name} ${status.toUpperCase()} at ${Math.round(util)}% load (${rawIn.toLocaleString()} > ${effectiveCap.toLocaleString()} RPS). Dropping ${dropped.toLocaleString()} RPS.`
      );
    } else if (util >= 72) {
      processed = rawIn;
      dropped = 0;
      const queueFactor = 1 / Math.max(0.14, 1 - util / 108);
      latencyMs = Math.round(cfg.baseLatencyMs * Math.min(6, queueFactor));
      errorRatePct = Number(((util - 72) * 0.08).toFixed(1));
      status = 'warning';
      note = `High load (${Math.round(util)}%) — near saturation`;
      pushTrace('warn', `${obj.name} at ${Math.round(util)}% utilization (p95 latency climbing to ~${Math.round(latencyMs * 1.9)}ms).`);
    } else {
      processed = rawIn;
      dropped = 0;
      const queueFactor = 1 / Math.max(0.35, 1 - (util / 100) * 0.65);
      latencyMs = Math.round(cfg.baseLatencyMs * queueFactor);
      errorRatePct = 0;
      status = 'healthy';
      if (rawIn > 0 && (role === 'cache' || role === 'cdn')) {
        const hitPct = Math.round((cfg.cacheHitRate ?? 0.75) * 100);
        note = `Serving ${hitPct}% cache hits`;
      }
    }

    // Circuit breaker trips cleanly when any downstream target is offline/crashed
    if (role === 'circuit_breaker' && !isOffline && outEdges.length > 0) {
      const hasDownstreamFault = outEdges.some((e) => forcedOfflineIds.has(e.targetId));
      if (hasDownstreamFault) {
        status = 'circuit_open';
        note = 'Circuit OPEN — fast-failing to prevent cascade';
        pushTrace('warn', `${obj.name} tripped OPEN to isolate downstream fault.`);
      }
    }

    const p95LatencyMs =
      status === 'offline'
        ? 0
        : status === 'crashed'
        ? Math.round(latencyMs * 2.6)
        : Math.round(latencyMs * (1.45 + util / 180));

    const suggestedState: SvgRuntimeState =
      isOffline
        ? 'off'
        : status === 'crashed' || status === 'overloaded'
        ? 'error'
        : 'active';

    nodeResults[id] = {
      objectId: id,
      name: obj.name,
      role,
      incomingRps: rawIn,
      processedRps: processed,
      droppedRps: dropped,
      effectiveCapacityRps: effectiveCap,
      utilizationPct: Math.round(util),
      latencyMs,
      p95LatencyMs,
      errorRatePct,
      status,
      suggestedState,
      monthlyCostUsd: estimateNodeMonthlyCost(role, cfg),
      note,
    };

    // Propagate downstream traffic across outgoing edges
    if (outEdges.length > 0) {
      let outboundRps = processed;

      // If cache is offline (cache_failure), pass the FULL raw miss load downstream!
      if (isOffline && (role === 'cache' || role === 'cdn')) {
        outboundRps = rawIn;
      } else if (!isOffline && (role === 'cache' || role === 'cdn')) {
        // Cache only accelerates READ traffic; WRITES bypass cache straight to DB!
        const readFrac = Math.min(1, Math.max(0, requestProfile.readRatio / 100));
        const effectiveHitRate = (cfg.cacheHitRate ?? 0.78) * readFrac;
        outboundRps = Math.round(processed * (1 - effectiveHitRate));
        if (rawIn > 0) {
          pushTrace(
            'ok',
            `${obj.name} absorbed ${Math.round(rawIn * effectiveHitRate).toLocaleString()} read RPS (${Math.round(effectiveHitRate * 100)}% effective hit), forwarding ${outboundRps.toLocaleString()} miss/write RPS.`
          );
        }
      }

      // Split fan-out traffic smartly (monitoring gets copy, LB splits evenly)
      const dataEdges = outEdges.filter((e) => detectNodeRole(nodeMap.get(e.targetId)!) !== 'monitoring');
      const monitorEdges = outEdges.filter((e) => detectNodeRole(nodeMap.get(e.targetId)!) === 'monitoring');

      monitorEdges.forEach((e) => {
        const prev = incomingRpsByNode.get(e.targetId) ?? 0;
        incomingRpsByNode.set(e.targetId, prev + rawIn * 0.25);
        edgeResults[e.id] = {
          connectionId: e.id,
          sourceId: e.sourceId,
          targetId: e.targetId,
          rps: Math.round(rawIn * 0.25),
          status: status === 'offline' ? 'offline' : 'healthy',
        };
      });

      const share =
        dataEdges.length === 0
          ? 0
          : role === 'lb'
          ? outboundRps / dataEdges.length
          : dataEdges.length > 1
          ? outboundRps * (0.72 / dataEdges.length + 0.28 / Math.max(2, dataEdges.length))
          : outboundRps;

      dataEdges.forEach((e) => {
        const edgeRps = Math.round(share);
        const prev = incomingRpsByNode.get(e.targetId) ?? 0;
        incomingRpsByNode.set(e.targetId, prev + edgeRps);
        edgeResults[e.id] = {
          connectionId: e.id,
          sourceId: e.sourceId,
          targetId: e.targetId,
          rps: edgeRps,
          status: isOffline && !(role === 'cache' || role === 'cdn')
            ? 'offline'
            : status === 'crashed' || status === 'overloaded'
            ? 'overloaded'
            : status === 'warning' || status === 'shedding'
            ? 'warning'
            : 'healthy',
        };
      });
    }
  }

  // Architecture Audit & SPOF Analysis
  const findings: AuditFinding[] = [];
  const rolesPresent = new Set(nodes.map((n) => detectNodeRole(n)));

  nodes.forEach((n) => {
    const res = nodeResults[n.id];
    const cfg = { ...getDefaultSimConfig(n), ...(n.simConfig ?? {}) };
    if (res.status === 'offline' && res.incomingRps > 0) {
      findings.push({
        id: `offline-${n.id}`,
        severity: 'critical',
        title: `${n.name} is OFFLINE (${res.droppedRps.toLocaleString()} RPS impacted)`,
        detail: res.note ?? 'Node is unreachable. Downstream traffic is failing or triggering stampedes.',
        targetObjectId: n.id,
      });
    } else if (res.status === 'crashed' || res.status === 'overloaded') {
      const targetReplicas = Math.max(
        cfg.replicas + 1,
        Math.ceil((res.incomingRps / Math.max(1, cfg.capacityRps)) * 1.35)
      );
      findings.push({
        id: `overload-${n.id}`,
        severity: 'critical',
        title: `${n.name} ${res.status === 'crashed' ? 'CRASHED' : 'Overloaded'} (${res.utilizationPct}%)`,
        detail: `Receiving ${res.incomingRps.toLocaleString()} RPS vs ${res.effectiveCapacityRps.toLocaleString()} RPS capacity. Scale replicas to ${targetReplicas}x or enable auto-scale.`,
        targetObjectId: n.id,
        fixAction: {
          label: `Scale to ${targetReplicas}×`,
          objectId: n.id,
          patch: { replicas: targetReplicas, autoScale: true },
        },
      });
    } else if (
      cfg.replicas <= 1 &&
      ['database', 'service', 'gateway', 'lb', 'auth', 'vector_db'].includes(res.role) &&
      res.incomingRps > 0
    ) {
      findings.push({
        id: `spof-${n.id}`,
        severity: 'warning',
        title: `SPOF: ${n.name} runs on 1 replica`,
        detail: `If this single instance crashes, downstream traffic stops. Add redundancy (2+ replicas).`,
        targetObjectId: n.id,
        fixAction: {
          label: 'Set 2× Replicas',
          objectId: n.id,
          patch: { replicas: 2 },
        },
      });
    }
  });

  if (nodes.length >= 2 && !rolesPresent.has('rate_limiter') && !rolesPresent.has('waf')) {
    findings.push({
      id: 'missing-rl',
      severity: 'warning',
      title: 'No Rate Limiter / WAF detected',
      detail: 'Traffic spikes or DDoS floods can hit core services directly. Add a Rate Limiter (Token Bucket) or WAF.',
    });
  }
  if (rolesPresent.has('database') && !rolesPresent.has('cache')) {
    findings.push({
      id: 'missing-cache',
      severity: 'warning',
      title: 'Database has no Cache layer',
      detail: 'Adding Redis/Cache in front of your DB typically cuts read RPS by 70–85% and slashes p95 latency.',
    });
  }
  if (rolesPresent.has('service') && !rolesPresent.has('circuit_breaker')) {
    findings.push({
      id: 'missing-cb',
      severity: 'warning',
      title: 'No Circuit Breaker for cascading faults',
      detail: 'Add a Circuit Breaker before external calls or databases so outages fail fast instead of exhausting threads.',
    });
  }
  if (nodes.length >= 3 && !rolesPresent.has('monitoring')) {
    findings.push({
      id: 'missing-obs',
      severity: 'warning',
      title: 'No Observability / Metrics node',
      detail: 'Add Monitoring / Tracing so architects can track p95 latency, error budgets, and SLA alerts.',
    });
  }
  if (
    findings.filter((f) => f.severity === 'critical').length === 0 &&
    nodes.length > 0
  ) {
    findings.push({
      id: 'passed-load',
      severity: 'good',
      title: `Passed ${totalUsers.toLocaleString()} users load check`,
      detail: 'No nodes crashed or went offline under the current traffic profile.',
    });
  }

  // Aggregate system scorecard
  const allRes = Object.values(nodeResults);
  const crashedCount = allRes.filter((r) => r.status === 'crashed' || r.status === 'overloaded').length;
  const warningCount = allRes.filter((r) => r.status === 'warning' || r.status === 'shedding' || r.status === 'circuit_open').length;
  const healthyCount = allRes.filter((r) => r.status === 'healthy').length;
  const offlineFaultCount = allRes.filter((r) => r.status === 'offline' && r.incomingRps > 0).length;

  const totalDropped = allRes.reduce((sum, r) => sum + r.droppedRps, 0);
  const effectiveErrorPct =
    totalIncomingRps > 0
      ? Number(Math.min(100, (totalDropped / Math.max(1, totalIncomingRps)) * 100).toFixed(1))
      : 0;
  const throughputRps = Math.max(0, totalIncomingRps - Math.min(totalIncomingRps, totalDropped));
  const availabilityPct = Number(Math.max(0, 100 - effectiveErrorPct).toFixed(2));

  const leafLatencies = allRes.filter((r) => r.incomingRps > 0 && r.status !== 'offline').map((r) => r.latencyMs);
  const p50LatencyMs = leafLatencies.reduce((a, b) => a + b, 0) > 0
    ? Math.round(leafLatencies.reduce((a, b) => a + b, 0) / Math.max(1, Math.sqrt(leafLatencies.length)))
    : 0;
  const p95LatencyMs = Math.round(p50LatencyMs * (crashedCount > 0 ? 2.4 : warningCount > 0 ? 1.75 : 1.4));
  const p99LatencyMs = Math.round(p95LatencyMs * 1.38);

  const verdict: SimulationResult['verdict'] =
    crashedCount > 0 || offlineFaultCount > 0 || effectiveErrorPct >= 15
      ? 'CRASHED'
      : warningCount > 0 || effectiveErrorPct > 1
      ? 'DEGRADED'
      : 'PASS';

  pushTrace(
    verdict === 'PASS' ? 'ok' : verdict === 'DEGRADED' ? 'warn' : 'error',
    `Result: ${verdict} — ${availabilityPct}% availability, p95 ~${p95LatencyMs}ms, ${effectiveErrorPct}% error rate, est. $${totalCostUsd.toLocaleString()}/mo.`
  );

  const timeline: TimelinePoint[] = patternMeta.curve.map((factor, i) => {
    const rps = Math.round(totalUsers * scenarioMultiplier * factor);
    const ratio = totalIncomingRps > 0 ? rps / totalIncomingRps : 0;
    const lat = Math.round(Math.max(4, p95LatencyMs * (0.55 + ratio * 0.65)));
    const err = ratio > 0.72 ? Math.round(effectiveErrorPct * Math.min(1.15, ratio)) : 0;
    return { t: `${(i + 1) * 5}s`, rps, latencyMs: lat, errors: err };
  });

  return {
    scenarioId,
    totalUsers,
    verdict,
    availabilityPct,
    throughputRps,
    droppedRps: totalDropped,
    errorRatePct: effectiveErrorPct,
    p50LatencyMs,
    p95LatencyMs,
    p99LatencyMs,
    monthlyCostUsd: totalCostUsd,
    crashedCount,
    warningCount,
    healthyCount,
    nodeResults,
    edgeResults,
    findings,
    trace,
    timeline,
    requestProfile,
    peakRps: totalIncomingRps,
    ranAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

// 1-Click Production-Grade 10K-User Architecture Template
export function buildProductionTemplate(): {
  objects: ModelObject[];
  connections: ModelConnection[];
  placements: { objectId: string; x: number; y: number; width: number; height: number }[];
} {
  const mk = (
    id: string,
    name: string,
    svgSlug: string,
    registryCategory: string,
    subtitle: string,
    simConfig: NodeSimConfig,
    inPortType = 'http',
    outPortType = 'http'
  ): ModelObject => ({
    id,
    name,
    kind: 'system',
    level: 2,
    description: subtitle,
    status: 'live',
    tags: ['system-design', 'production'],
    technology: [registryCategory, 'Sim'],
    links: [],
    updatedAt: 'Today',
    svgSlug,
    runtimeState: 'active',
    nodeMode: 'executable',
    inPortType,
    outPortType,
    registryCategory,
    registryGroup: 'system-design',
    simConfig,
  });

  const objects: ModelObject[] = [
    mk('prod-cdn', 'Cloudflare CDN / WAF', 'cdn-edge', 'Storage / CDN', 'Edge cache & DDoS absorption', { capacityRps: 18000, replicas: 2, baseLatencyMs: 6, cacheHitRate: 0.35, autoScale: true }),
    mk('prod-lb', 'Load Balancer (L4/L7)', 'load-balancer', 'Traffic / API', 'Distributes traffic across gateways', { capacityRps: 6000, replicas: 2, baseLatencyMs: 3, autoScale: false }),
    mk('prod-rl', 'Rate Limiter (Token Bucket)', 'rate-limiter', 'Traffic / API', 'Protects backend from burst/DDoS', { capacityRps: 4200, replicas: 2, baseLatencyMs: 2, autoScale: false }),
    mk('prod-gw', 'API Gateway', 'api-gateway', 'Traffic / API', 'Routing, TLS termination, versioning', { capacityRps: 2400, replicas: 2, baseLatencyMs: 7, autoScale: false }),
    mk('prod-auth', 'Auth Gateway (JWT)', 'auth-gateway', 'Security', 'OAuth2/JWT verification & RBAC', { capacityRps: 2000, replicas: 2, baseLatencyMs: 10, autoScale: false }),
    mk('prod-svc', 'Core API Service', 'stateless-service', 'Compute', 'Horizontally scalable stateless pods', { capacityRps: 800, replicas: 3, baseLatencyMs: 14, autoScale: false }),
    mk('prod-cb', 'Circuit Breaker', 'circuit-breaker', 'Reliability', 'Prevents cascading DB outages', { capacityRps: 9000, replicas: 2, baseLatencyMs: 1, autoScale: true }),
    mk('prod-cache', 'Redis Cache Cluster', 'redis-cache', 'Caching', '80% read offload cache layer', { capacityRps: 5000, replicas: 2, baseLatencyMs: 2, cacheHitRate: 0.8, autoScale: false }),
    mk('prod-db', 'PostgreSQL Primary + Replica', 'postgres-db', 'Database', 'ACID relational persistence', { capacityRps: 450, replicas: 2, baseLatencyMs: 18, autoScale: false }, 'any', 'rows'),
    mk('prod-mq', 'Kafka Event Bus', 'kafka-broker', 'Messaging', 'Async jobs & decoupled events', { capacityRps: 12000, replicas: 3, baseLatencyMs: 5, autoScale: true }, 'any', 'event'),
    mk('prod-obs', 'Metrics & Tracing', 'prometheus-metrics', 'Observability', 'Prometheus + OTel latency alerts', { capacityRps: 25000, replicas: 2, baseLatencyMs: 2, autoScale: true }, 'any', 'alert'),
  ];

  const placements = [
    { objectId: 'prod-cdn', x: 60, y: 240, width: 144, height: 132 },
    { objectId: 'prod-lb', x: 250, y: 240, width: 144, height: 132 },
    { objectId: 'prod-rl', x: 440, y: 240, width: 144, height: 132 },
    { objectId: 'prod-gw', x: 630, y: 240, width: 144, height: 132 },
    { objectId: 'prod-auth', x: 630, y: 70, width: 144, height: 132 },
    { objectId: 'prod-svc', x: 825, y: 240, width: 144, height: 132 },
    { objectId: 'prod-cb', x: 1015, y: 150, width: 144, height: 132 },
    { objectId: 'prod-cache', x: 1200, y: 150, width: 144, height: 132 },
    { objectId: 'prod-db', x: 1385, y: 150, width: 144, height: 132 },
    { objectId: 'prod-mq', x: 1015, y: 345, width: 144, height: 132 },
    { objectId: 'prod-obs', x: 1200, y: 345, width: 144, height: 132 },
  ];

  const link = (id: string, sourceId: string, targetId: string, label: string): ModelConnection => ({
    id,
    sourceId,
    targetId,
    label,
    description: '',
    technology: [],
    direction: 'one-way',
    status: 'live',
    tags: ['prod'],
  });

  const connections: ModelConnection[] = [
    link('pc-1', 'prod-cdn', 'prod-lb', 'Edge HTTPS'),
    link('pc-2', 'prod-lb', 'prod-rl', 'Route'),
    link('pc-3', 'prod-rl', 'prod-gw', 'Allowed'),
    link('pc-4', 'prod-gw', 'prod-auth', 'Verify JWT'),
    link('pc-5', 'prod-gw', 'prod-svc', 'Proxy /v1'),
    link('pc-6', 'prod-svc', 'prod-cb', 'Guard'),
    link('pc-7', 'prod-cb', 'prod-cache', 'Read'),
    link('pc-8', 'prod-cache', 'prod-db', 'Miss → SQL'),
    link('pc-9', 'prod-svc', 'prod-mq', 'Publish'),
    link('pc-10', 'prod-svc', 'prod-obs', 'Telemetry'),
  ];

  return { objects, connections, placements };
}
