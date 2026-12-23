import type { Diagram, ModelConnection, ModelObject, ObjectKind } from '../types';
import { arePortsCompatible } from '../data/svgRegistry';
import type { GeneratedArchitecture } from './aiArchitect';

export interface SubLayerNodeSpec {
  key: string;
  slug: string;
  name: string;
  kind: ObjectKind;
  category: string;
  role: string;
  inPort: string;
  outPort: string;
  accent: string;
  capacityRps?: number;
  replicas?: number;
  baseLatencyMs?: number;
  cacheHitRate?: number;
  autoScale?: boolean;
}

export interface SubLayerEdgeSpec {
  from: string;
  to: string;
  label: string;
}

export interface RawLlmSubLayer {
  parentKey?: string;
  title?: string;
  description?: string;
  nodes?: Partial<SubLayerNodeSpec>[];
  edges?: Partial<SubLayerEdgeSpec>[];
}

interface BuiltSubLayer {
  parentObjId: string;
  parentName: string;
  level: 2 | 3;
  diagram: Diagram;
  objects: ModelObject[];
  connections: ModelConnection[];
  nodeSpecs: { objId: string; key: string; name: string }[];
}

const NODE_W = 152;
const NODE_H = 128;

const SAFE_SLUG_DEFAULTS: Record<
  string,
  { kind: ObjectKind; category: string; accent: string; inPort: string; outPort: string }
> = {
  'api-gateway': { kind: 'api', category: 'Traffic / API', accent: '#7a8a00', inPort: 'http', outPort: 'http' },
  'auth-gateway': { kind: 'system', category: 'Security', accent: '#4f46e5', inPort: 'http', outPort: 'http' },
  'rate-limiter': { kind: 'system', category: 'Reliability', accent: '#d97706', inPort: 'http', outPort: 'http' },
  'circuit-breaker': { kind: 'api', category: 'Reliability', accent: '#e11d48', inPort: 'json', outPort: 'json' },
  'stateless-service': { kind: 'api', category: 'Compute', accent: '#0d9488', inPort: 'http', outPort: 'json' },
  'background-worker': { kind: 'system', category: 'Compute', accent: '#059669', inPort: 'event', outPort: 'json' },
  'redis-cache': { kind: 'database', category: 'Caching', accent: '#0d9488', inPort: 'http', outPort: 'json' },
  'relational-database': { kind: 'database', category: 'Database', accent: '#d97706', inPort: 'sql', outPort: 'sql' },
  'object-storage': { kind: 'bucket', category: 'Object Storage', accent: '#d97706', inPort: 'any', outPort: 'any' },
  'vector-database': { kind: 'database', category: 'RAG Pipeline', accent: '#4f46e5', inPort: 'json', outPort: 'json' },
  'llm-foundation-model': { kind: 'bot', category: 'LLM Core', accent: '#7c3aed', inPort: 'text', outPort: 'text' },
  'kafka-topic-partitions': { kind: 'event', category: 'Messaging', accent: '#7a8a00', inPort: 'event', outPort: 'event' },
  'rabbitmq-exchange': { kind: 'event', category: 'Messaging', accent: '#d97706', inPort: 'event', outPort: 'event' },
  'load-balancer': { kind: 'system', category: 'Traffic / API', accent: '#1f2937', inPort: 'http', outPort: 'http' },
  'firewall-waf': { kind: 'system', category: 'Security', accent: '#e11d48', inPort: 'http', outPort: 'http' },
  'dashboards': { kind: 'uiview', category: 'Observability', accent: '#059669', inPort: 'event', outPort: 'json' },
};

function createsCycle(adj: Map<string, string[]>, from: string, to: string): boolean {
  if (from === to) return true;
  const visited = new Set<string>();
  const stack = [to];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (cur === from) return true;
    if (visited.has(cur)) continue;
    visited.add(cur);
    for (const nxt of adj.get(cur) ?? []) stack.push(nxt);
  }
  return false;
}

function layoutLayered(nodes: SubLayerNodeSpec[], edges: SubLayerEdgeSpec[]) {
  const inDeg = new Map<string, number>();
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => {
    inDeg.set(n.key, 0);
    adj.set(n.key, []);
  });
  edges.forEach((e) => {
    adj.get(e.from)?.push(e.to);
    inDeg.set(e.to, (inDeg.get(e.to) ?? 0) + 1);
  });

  const colOf = new Map<string, number>();
  const q: string[] = [];
  nodes.forEach((n) => {
    if ((inDeg.get(n.key) ?? 0) === 0) {
      colOf.set(n.key, 0);
      q.push(n.key);
    }
  });
  while (q.length > 0) {
    const u = q.shift()!;
    const cu = colOf.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      if ((colOf.get(v) ?? 0) < cu + 1) colOf.set(v, cu + 1);
      const next = (inDeg.get(v) ?? 1) - 1;
      inDeg.set(v, next);
      if (next === 0) q.push(v);
    }
  }

  const groups = new Map<number, SubLayerNodeSpec[]>();
  nodes.forEach((n) => {
    const c = colOf.get(n.key) ?? 0;
    const list = groups.get(c) ?? [];
    list.push(n);
    groups.set(c, list);
  });

  const maxRows = Math.max(1, ...Array.from(groups.values()).map((g) => g.length));
  const totalH = maxRows * 175;
  const pos = new Map<string, { x: number; y: number }>();
  for (const [col, list] of groups.entries()) {
    const startY = Math.max(90, Math.round((totalH - (list.length - 1) * 175) / 2));
    list.forEach((n, idx) => {
      pos.set(n.key, { x: 60 + col * 250, y: startY + idx * 175 });
    });
  }
  return pos;
}

function buildSubLayer(
  prefix: string,
  parentObj: ModelObject,
  level: 2 | 3,
  title: string,
  description: string,
  rawNodes: SubLayerNodeSpec[],
  rawEdges: SubLayerEdgeSpec[],
  domain: string
): BuiltSubLayer {
  const seenKeys = new Set<string>();
  const nodes: SubLayerNodeSpec[] = [];
  rawNodes.forEach((n, i) => {
    let key = (n.key || `n${i + 1}`).replace(/[^a-zA-Z0-9_]/g, '') || `n${i + 1}`;
    let s = 2;
    while (seenKeys.has(key)) key = `${key}${s++}`;
    seenKeys.add(key);
    nodes.push({ ...n, key });
  });

  const nodeMap = new Map(nodes.map((n) => [n.key, n]));
  const adj = new Map<string, string[]>();
  const edgeSeen = new Set<string>();
  const edges: SubLayerEdgeSpec[] = [];

  for (const e of rawEdges) {
    if (!nodeMap.has(e.from) || !nodeMap.has(e.to)) continue;
    const ek = `${e.from}->${e.to}`;
    if (edgeSeen.has(ek) || createsCycle(adj, e.from, e.to)) continue;
    edgeSeen.add(ek);
    const list = adj.get(e.from) ?? [];
    list.push(e.to);
    adj.set(e.from, list);

    const src = nodeMap.get(e.from)!;
    const tgt = nodeMap.get(e.to)!;
    if (!arePortsCompatible(src.outPort, tgt.inPort)) {
      src.outPort = 'any';
    }
    edges.push(e);
  }

  const positions = layoutLayered(nodes, edges);
  const idMap = new Map<string, string>();
  const objects: ModelObject[] = nodes.map((n) => {
    const objId = `${prefix}_${n.key}`;
    idMap.set(n.key, objId);
    return {
      id: objId,
      name: n.name,
      kind: n.kind,
      level,
      parentObjectId: parentObj.id,
      description: n.role,
      status: 'live',
      tags: ['ai-generated', `l${level}-internal`],
      technology: [n.category],
      links: [],
      updatedAt: `AI L${level} Architecture`,
      svgSlug: n.slug,
      runtimeState: 'active',
      nodeMode: 'executable',
      inPortType: n.inPort,
      outPortType: n.outPort,
      registryCategory: n.category,
      registryGroup: 'system-design',
      accentColor: n.accent,
      simConfig: {
        capacityRps: n.capacityRps ?? 1800,
        replicas: n.replicas ?? 2,
        baseLatencyMs: n.baseLatencyMs ?? 12,
        autoScale: n.autoScale ?? true,
        ...(n.cacheHitRate ? { cacheHitRate: n.cacheHitRate } : {}),
      },
    };
  });

  const connections: ModelConnection[] = edges.map((e, i) => ({
    id: `${prefix}_e${i + 1}`,
    sourceId: idMap.get(e.from)!,
    targetId: idMap.get(e.to)!,
    label: e.label,
    description: e.label,
    technology: [],
    direction: 'one-way',
    status: 'live',
    tags: ['ai-generated', `l${level}-internal`],
  }));

  const diagram: Diagram = {
    id: `diag-${prefix}`,
    name: title,
    level,
    domain,
    parentObjectId: parentObj.id,
    description,
    lastEdited: 'Generated by AI Head',
    pinned: false,
    placements: nodes.map((n) => {
      const p = positions.get(n.key) ?? { x: 60, y: 120 };
      return { objectId: idMap.get(n.key)!, x: p.x, y: p.y, width: NODE_W, height: NODE_H };
    }),
    comments: [
      {
        id: `${prefix}_c1`,
        x: 60,
        y: 32,
        author: 'AI Architect Head',
        text: `Internal L${level} architecture inside "${parentObj.name}". Click any node → Run Bot Check, or press Execute workflow to evaluate this layer manually.`,
        createdAt: 'Now',
        resolved: false,
        replies: [],
      },
    ],
    flows:
      connections.length > 0
        ? [
            {
              id: `${prefix}_flow`,
              name: `${title} Flow`,
              description,
              steps: connections.slice(0, 6).map((c, idx) => ({
                id: `${prefix}_fs${idx + 1}`,
                order: idx + 1,
                connectionId: c.id,
                description: c.label,
              })),
            },
          ]
        : [],
  };

  return {
    parentObjId: parentObj.id,
    parentName: parentObj.name,
    level,
    diagram,
    objects,
    connections,
    nodeSpecs: nodes.map((n) => ({ objId: idMap.get(n.key)!, key: n.key, name: n.name })),
  };
}

interface InternalTemplate {
  title: string;
  description: string;
  nodes: SubLayerNodeSpec[];
  edges: SubLayerEdgeSpec[];
  /** Optional L3 drill-down inside one of this L2 layer's nodes */
  l3?: {
    targetNodeKey: string;
    title: string;
    description: string;
    nodes: SubLayerNodeSpec[];
    edges: SubLayerEdgeSpec[];
  };
}

function pickTemplateForL1Node(obj: ModelObject): InternalTemplate | null {
  const s = `${obj.svgSlug ?? ''} ${obj.name} ${obj.registryCategory ?? ''}`.toLowerCase();

  // 1. Data Handling / Document Ingestion (PDF / VTT -> Chunker -> Embedder -> Vector DB)
  if (/(pdf|vtt|doc.*store|ingest|data.?handl|transcript)/.test(s) && !/chunker/.test(s)) {
    return {
      title: `${obj.name} — Data Ingestion (L2)`,
      description: 'How raw files load, clean, split into overlapping chunks, embed into 384-d vectors, and write to the Vector DB.',
      nodes: [
        { key: 'load', slug: 'object-storage', name: 'Raw Doc Loader', kind: 'bucket', category: 'Object Storage', role: 'Reads PDF/VTT files & metadata', inPort: 'any', outPort: 'any', accent: '#d97706', capacityRps: 2000, baseLatencyMs: 16 },
        { key: 'clean', slug: 'background-worker', name: 'Parser & Cleaner', kind: 'system', category: 'Compute', role: 'Strips timestamps, HTML & noise', inPort: 'any', outPort: 'text', accent: '#059669', capacityRps: 1400, baseLatencyMs: 12 },
        { key: 'chunk', slug: 'background-worker', name: 'Document Chunker (1000/150)', kind: 'system', category: 'Compute', role: 'Splits text into 1000-char overlapping chunks', inPort: 'text', outPort: 'text', accent: '#7c3aed', capacityRps: 950, baseLatencyMs: 14 },
        { key: 'embed', slug: 'stateless-service', name: 'Embedding Encoder (bge-small)', kind: 'api', category: 'Compute', role: 'Batch-encodes 384-d dense vectors', inPort: 'text', outPort: 'embedding', accent: '#4f46e5', capacityRps: 420, baseLatencyMs: 38 },
        { key: 'write', slug: 'vector-database', name: 'Vector Index Writer', kind: 'database', category: 'RAG Pipeline', role: 'Upserts chunks + vectors into Chroma', inPort: 'embedding', outPort: 'json', accent: '#2563eb', capacityRps: 750, baseLatencyMs: 22 },
      ],
      edges: [
        { from: 'load', to: 'clean', label: 'Raw Stream' },
        { from: 'clean', to: 'chunk', label: 'Clean Text' },
        { from: 'chunk', to: 'embed', label: '1000/150 Chunks' },
        { from: 'embed', to: 'write', label: '384-d Vectors' },
      ],
      l3: {
        targetNodeKey: 'chunk',
        title: 'Document Chunker Internals (L3)',
        description: 'Step-by-step splitting inside RecursiveCharacterTextSplitter preserving context across chunk edges.',
        nodes: [
          { key: 'raw', slug: 'stateless-service', name: 'Text Stream Input', kind: 'api', category: 'Compute', role: 'Receives cleaned transcript/doc text', inPort: 'text', outPort: 'text', accent: '#0d9488', capacityRps: 2000, baseLatencyMs: 3 },
          { key: 'para', slug: 'stateless-service', name: 'Paragraph / Sentence Split', kind: 'api', category: 'Compute', role: 'Splits on \\n\\n, \\n, then punctuation', inPort: 'text', outPort: 'text', accent: '#7c3aed', capacityRps: 1800, baseLatencyMs: 5 },
          { key: 'win', slug: 'stateless-service', name: 'Chunk Window (1000 chars)', kind: 'api', category: 'Compute', role: 'Packs segments up to chunk_size=1000', inPort: 'text', outPort: 'text', accent: '#4f46e5', capacityRps: 1500, baseLatencyMs: 4 },
          { key: 'ovl', slug: 'redis-cache', name: 'Overlap Buffer (150 chars)', kind: 'database', category: 'Caching', role: 'Carries trailing 150 chars to next chunk', inPort: 'text', outPort: 'text', accent: '#0d9488', capacityRps: 3000, baseLatencyMs: 2, cacheHitRate: 0.9 },
          { key: 'tag', slug: 'background-worker', name: 'Chunk Metadata Tagger', kind: 'system', category: 'Compute', role: 'Attaches source, page/session & chunk_id', inPort: 'text', outPort: 'json', accent: '#059669', capacityRps: 1600, baseLatencyMs: 3 },
        ],
        edges: [
          { from: 'raw', to: 'para', label: 'Segment' },
          { from: 'para', to: 'win', label: 'Fill 1000' },
          { from: 'win', to: 'ovl', label: 'Keep 150 Tail' },
          { from: 'ovl', to: 'tag', label: 'Attach Meta' },
        ],
      },
    };
  }

  // 2. Retriever / Vector DB internals (+ L3 Cross-Encoder Reranker)
  if (/(vector|chroma|retriev|qdrant|pinecone|milvus)/.test(s)) {
    return {
      title: `${obj.name} — Retrieval & Reranking (L2)`,
      description: 'How a user query embeds, pulls top fetch_k=10 candidates, filters metadata, reranks down to top_k=5, and packages citations.',
      nodes: [
        { key: 'qemb', slug: 'stateless-service', name: 'Query Embedder (384-d)', kind: 'api', category: 'Compute', role: 'Embeds user query into same vector space', inPort: 'json', outPort: 'embedding', accent: '#7c3aed', capacityRps: 800, baseLatencyMs: 18 },
        { key: 'ann', slug: 'vector-database', name: 'HNSW Index (fetch_k=10)', kind: 'database', category: 'RAG Pipeline', role: 'Fast cosine similarity search over Chroma', inPort: 'embedding', outPort: 'json', accent: '#2563eb', capacityRps: 900, baseLatencyMs: 22 },
        { key: 'flt', slug: 'stateless-service', name: 'Metadata & ACL Filter', kind: 'api', category: 'Security', role: 'Applies tenant, date & access filters', inPort: 'json', outPort: 'json', accent: '#4f46e5', capacityRps: 1500, baseLatencyMs: 6 },
        { key: 'rr', slug: 'stateless-service', name: 'Cross-Encoder Reranker', kind: 'api', category: 'Compute', role: 'Scores 10 pairs → keeps best top_k=5', inPort: 'json', outPort: 'text', accent: '#6d28d9', capacityRps: 320, baseLatencyMs: 65 },
        { key: 'ctx', slug: 'stateless-service', name: 'Context Builder & Citations', kind: 'api', category: 'Compute', role: 'Dedupes chunks & formats prompt context', inPort: 'text', outPort: 'text', accent: '#059669', capacityRps: 1600, baseLatencyMs: 5 },
      ],
      edges: [
        { from: 'qemb', to: 'ann', label: 'Query Vector' },
        { from: 'ann', to: 'flt', label: '10 Candidates' },
        { from: 'flt', to: 'rr', label: 'Allowed Chunks' },
        { from: 'rr', to: 'ctx', label: 'Top-5 Ranked' },
      ],
      l3: {
        targetNodeKey: 'rr',
        title: 'Cross-Encoder Reranker Internals (L3)',
        description: 'Pairwise scoring inside ms-marco-MiniLM-L-6-v2 to maximize Context Precision.',
        nodes: [
          { key: 'pair', slug: 'stateless-service', name: 'Query + Chunk Pairer', kind: 'api', category: 'Compute', role: 'Builds 10 (query, chunk) input pairs', inPort: 'json', outPort: 'json', accent: '#2563eb', capacityRps: 1200, baseLatencyMs: 4 },
          { key: 'score', slug: 'llm-foundation-model', name: 'MiniLM-L-6-v2 Scorer', kind: 'bot', category: 'Compute', role: 'Jointly attends query & chunk text', inPort: 'json', outPort: 'json', accent: '#7c3aed', capacityRps: 380, baseLatencyMs: 52 },
          { key: 'sort', slug: 'stateless-service', name: 'Relevance Rank Sorter', kind: 'api', category: 'Compute', role: 'Sorts candidates descending by logit', inPort: 'json', outPort: 'json', accent: '#0d9488', capacityRps: 2000, baseLatencyMs: 2 },
          { key: 'cut', slug: 'rate-limiter', name: 'Top-5 Cutoff Filter', kind: 'system', category: 'Compute', role: 'Drops low-relevance noise beyond top_k=5', inPort: 'json', outPort: 'text', accent: '#059669', capacityRps: 2200, baseLatencyMs: 2 },
        ],
        edges: [
          { from: 'pair', to: 'score', label: '10 Pairs' },
          { from: 'score', to: 'sort', label: 'Logit Scores' },
          { from: 'sort', to: 'cut', label: 'Keep Top-5' },
        ],
      },
    };
  }

  // 3. Cross-Encoder Reranker (if separate on L1)
  if (/(rerank|cross.?encoder)/.test(s)) {
    return {
      title: `${obj.name} — Pair Scoring (L2)`,
      description: 'Internal ms-marco-MiniLM-L-6-v2 cross-encoder flow boosting Context Precision before the LLM.',
      nodes: [
        { key: 'pair', slug: 'stateless-service', name: 'Query + Chunk Pairer', kind: 'api', category: 'Compute', role: 'Builds (query, candidate) pairs', inPort: 'json', outPort: 'json', accent: '#2563eb', capacityRps: 1200, baseLatencyMs: 4 },
        { key: 'score', slug: 'llm-foundation-model', name: 'MiniLM-L-6-v2 Scorer', kind: 'bot', category: 'Compute', role: 'Scores semantic match per pair', inPort: 'json', outPort: 'json', accent: '#7c3aed', capacityRps: 380, baseLatencyMs: 52 },
        { key: 'sort', slug: 'stateless-service', name: 'Top-K Selector (k=5)', kind: 'api', category: 'Compute', role: 'Keeps top-5 highest-scoring chunks', inPort: 'json', outPort: 'text', accent: '#059669', capacityRps: 2200, baseLatencyMs: 3 },
      ],
      edges: [
        { from: 'pair', to: 'score', label: '10 Pairs' },
        { from: 'score', to: 'sort', label: 'Ranked Scores' },
      ],
    };
  }

  // 4. Agent Router / Tool Caller
  if (/(agent|tool.?call)/.test(s)) {
    return {
      title: `${obj.name} — Agentic Loop (L2)`,
      description: 'Internal tool-calling orchestration: intent plan, tool dispatch, 429 retry backoff, and response synthesis.',
      nodes: [
        { key: 'plan', slug: 'stateless-service', name: 'Intent & Tool Planner', kind: 'api', category: 'Compute', role: 'Chooses Retriever, SQL tool, or direct answer', inPort: 'http', outPort: 'json', accent: '#7c3aed', capacityRps: 900, baseLatencyMs: 22 },
        { key: 'guard', slug: 'circuit-breaker', name: 'Loop Cap & 429 Backoff', kind: 'api', category: 'Reliability', role: 'Enforces max_steps=4 & retry jitter', inPort: 'json', outPort: 'json', accent: '#e11d48', capacityRps: 1500, baseLatencyMs: 4 },
        { key: 'exec', slug: 'background-worker', name: 'Tool Executor Sandbox', kind: 'system', category: 'Compute', role: 'Runs selected tool calls safely with timeout', inPort: 'json', outPort: 'json', accent: '#059669', capacityRps: 800, baseLatencyMs: 35 },
        { key: 'agg', slug: 'stateless-service', name: 'Result Synthesizer', kind: 'api', category: 'Compute', role: 'Combines tool outputs into clean payload', inPort: 'json', outPort: 'json', accent: '#0d9488', capacityRps: 1200, baseLatencyMs: 8 },
      ],
      edges: [
        { from: 'plan', to: 'guard', label: 'Tool Plan' },
        { from: 'guard', to: 'exec', label: 'Dispatch Call' },
        { from: 'exec', to: 'agg', label: 'Tool Output' },
      ],
    };
  }

  // 5. Grounded LLM Generator
  if (/(llm|generator)/.test(s)) {
    return {
      title: `${obj.name} — Prompt & Generation (L2)`,
      description: 'How retrieved context joins the system prompt, runs through the LLM, and gets citation-checked.',
      nodes: [
        { key: 'sys', slug: 'stateless-service', name: 'System Prompt Guard', kind: 'api', category: 'Security', role: 'Applies grounding & scope instructions', inPort: 'text', outPort: 'text', accent: '#4f46e5', capacityRps: 2000, baseLatencyMs: 4 },
        { key: 'inj', slug: 'stateless-service', name: 'Context Injector (Top-5)', kind: 'api', category: 'Compute', role: 'Fits top-5 chunks into token window', inPort: 'text', outPort: 'text', accent: '#0d9488', capacityRps: 1800, baseLatencyMs: 5 },
        { key: 'inf', slug: 'llm-foundation-model', name: 'LLM Inference Engine', kind: 'bot', category: 'LLM Core', role: 'Streams grounded tokens from model', inPort: 'text', outPort: 'text', accent: '#7c3aed', capacityRps: 220, baseLatencyMs: 220 },
        { key: 'cit', slug: 'stateless-service', name: 'Citation & Faithfulness Check', kind: 'api', category: 'Compute', role: 'Verifies claims map back to chunks', inPort: 'text', outPort: 'json', accent: '#059669', capacityRps: 1500, baseLatencyMs: 12 },
      ],
      edges: [
        { from: 'sys', to: 'inj', label: 'Base Prompt' },
        { from: 'inj', to: 'inf', label: 'Grounded Prompt' },
        { from: 'inf', to: 'cit', label: 'Draft Answer' },
      ],
    };
  }

  // 6. Core API / Payment / Business Service
  if (/(core|payment|ledger|order|feed|chat|shortener|service)/.test(s) && obj.svgSlug !== 'background-worker') {
    return {
      title: `${obj.name} — Service Internals (L2)`,
      description: 'Inside the service layer: validation, idempotency check, core domain logic, and outbox write.',
      nodes: [
        { key: 'val', slug: 'stateless-service', name: 'Schema & Auth Validator', kind: 'api', category: 'Security', role: 'Validates payload, RBAC & limits', inPort: 'http', outPort: 'json', accent: '#4f46e5', capacityRps: 3000, baseLatencyMs: 4 },
        { key: 'idem', slug: 'redis-cache', name: 'Idempotency Check', kind: 'database', category: 'Caching', role: 'Prevents duplicate retries', inPort: 'json', outPort: 'json', accent: '#0d9488', capacityRps: 5000, baseLatencyMs: 2, cacheHitRate: 0.9 },
        { key: 'biz', slug: 'stateless-service', name: 'Domain Rules Engine', kind: 'api', category: 'Compute', role: 'Runs core workflow & state rules', inPort: 'json', outPort: 'json', accent: '#7a8a00', capacityRps: 2200, baseLatencyMs: 12 },
        { key: 'out', slug: 'kafka-topic-partitions', name: 'Outbox Event Emitter', kind: 'event', category: 'Messaging', role: 'Publishes reliable domain events', inPort: 'json', outPort: 'event', accent: '#d97706', capacityRps: 4500, baseLatencyMs: 4 },
      ],
      edges: [
        { from: 'val', to: 'idem', label: 'Validated' },
        { from: 'idem', to: 'biz', label: 'Unique Key' },
        { from: 'biz', to: 'out', label: 'Emit Event' },
      ],
    };
  }

  // 7. Primary SQL Database internals
  if (obj.svgSlug === 'relational-database') {
    return {
      title: `${obj.name} — DB Internals (L2)`,
      description: 'How queries flow through connection pooling, planner/indexes, WAL primary write, and replica sync.',
      nodes: [
        { key: 'pool', slug: 'load-balancer', name: 'Connection Pool (PgBouncer)', kind: 'system', category: 'Database', role: 'Reuses scarce DB connections', inPort: 'sql', outPort: 'sql', accent: '#2563eb', capacityRps: 4000, baseLatencyMs: 2 },
        { key: 'plan', slug: 'stateless-service', name: 'Query Planner & B-Tree Index', kind: 'api', category: 'Database', role: 'Picks fast index scans over full scans', inPort: 'sql', outPort: 'sql', accent: '#0d9488', capacityRps: 2400, baseLatencyMs: 6 },
        { key: 'wal', slug: 'relational-database', name: 'Primary WAL & Storage', kind: 'database', category: 'Database', role: 'Durably commits ACID transactions', inPort: 'sql', outPort: 'sql', accent: '#d97706', capacityRps: 1800, baseLatencyMs: 10 },
        { key: 'rep', slug: 'relational-database', name: 'Read Replica Sync', kind: 'database', category: 'Database', role: 'Streams WAL to offload reads', inPort: 'sql', outPort: 'sql', accent: '#059669', capacityRps: 3200, baseLatencyMs: 8 },
      ],
      edges: [
        { from: 'pool', to: 'plan', label: 'Pooled SQL' },
        { from: 'plan', to: 'wal', label: 'Write Tx' },
        { from: 'wal', to: 'rep', label: 'WAL Stream' },
      ],
    };
  }

  // 8. API Gateway / Load Balancer
  if (obj.svgSlug === 'api-gateway' || obj.svgSlug === 'load-balancer') {
    return {
      title: `${obj.name} — Edge Pipeline (L2)`,
      description: 'TLS termination, token check, rate limiting, and upstream route dispatch.',
      nodes: [
        { key: 'tls', slug: 'firewall-waf', name: 'TLS & WAF Shield', kind: 'system', category: 'Security', role: 'Terminates HTTPS & blocks bad bots', inPort: 'http', outPort: 'http', accent: '#e11d48', capacityRps: 6000, baseLatencyMs: 3 },
        { key: 'jwt', slug: 'auth-gateway', name: 'JWT Auth Check', kind: 'system', category: 'Security', role: 'Verifies token signature & expiry', inPort: 'http', outPort: 'http', accent: '#4f46e5', capacityRps: 4500, baseLatencyMs: 5 },
        { key: 'rl', slug: 'rate-limiter', name: 'Token Bucket Limiter', kind: 'system', category: 'Reliability', role: 'Caps burst RPS per client IP/user', inPort: 'http', outPort: 'http', accent: '#d97706', capacityRps: 5000, baseLatencyMs: 2 },
        { key: 'rt', slug: 'stateless-service', name: 'Route Dispatcher', kind: 'api', category: 'Traffic / API', role: 'Forwards to healthy upstream pods', inPort: 'http', outPort: 'json', accent: '#7a8a00', capacityRps: 4800, baseLatencyMs: 3 },
      ],
      edges: [
        { from: 'tls', to: 'jwt', label: 'Clean HTTPS' },
        { from: 'jwt', to: 'rl', label: 'Identity OK' },
        { from: 'rl', to: 'rt', label: 'Within Quota' },
      ],
    };
  }

  return null;
}

/**
 * Attaches L2 and L3 internal architecture diagrams to any generated L1 workflow.
 * Honors custom `llmSubLayers` from NVIDIA Nemotron first, then auto-fills rich
 * domain templates for core subsystems (Data Ingestion, Vector DB/Retriever,
 * Reranker, Chunking, Agent Loop, LLM, Service, DB, Edge).
 */
export function attachInternalSubLayers(
  arch: GeneratedArchitecture,
  llmSubLayers: RawLlmSubLayer[] = [],
  l1KeyToObjId?: Map<string, string>
): GeneratedArchitecture {
  const l1Ids = new Set(arch.diagram.placements.map((p) => p.objectId));
  const l1Objects = arch.objects.filter((o) => l1Ids.has(o.id));
  const objById = new Map(arch.objects.map((o) => [o.id, o]));

  const allObjects: ModelObject[] = [...arch.objects];
  const allConnections: ModelConnection[] = [...arch.connections];
  const subDiagrams: Diagram[] = [];
  const coveredParentIds = new Set<string>();
  const layersSummary: { level: 1 | 2 | 3; name: string; parentName?: string; nodeCount: number }[] = [
    { level: 1, name: arch.diagram.name, nodeCount: l1Objects.length },
  ];

  // 1. Honor valid custom L2 sub-layers from NVIDIA Nemotron
  llmSubLayers.slice(0, 6).forEach((raw, idx) => {
    const parentId = raw.parentKey ? l1KeyToObjId?.get(raw.parentKey) : undefined;
    const parentObj = parentId ? objById.get(parentId) : undefined;
    if (!parentObj || coveredParentIds.has(parentObj.id)) return;
    const rNodes = Array.isArray(raw.nodes) ? raw.nodes : [];
    if (rNodes.length < 2) return;

    const specs: SubLayerNodeSpec[] = rNodes.slice(0, 6).map((rn, nIdx) => {
      const slug = rn.slug && SAFE_SLUG_DEFAULTS[rn.slug] ? rn.slug : 'stateless-service';
      const def = SAFE_SLUG_DEFAULTS[slug];
      return {
        key: String(rn.key || `s${nIdx + 1}`),
        slug,
        name: String(rn.name || `Step ${nIdx + 1}`).slice(0, 38),
        kind: def.kind,
        category: def.category,
        role: String(rn.role || `Internal step inside ${parentObj.name}`).slice(0, 90),
        inPort: rn.inPort || def.inPort,
        outPort: rn.outPort || def.outPort,
        accent: def.accent,
        capacityRps: rn.capacityRps,
        replicas: rn.replicas,
        baseLatencyMs: rn.baseLatencyMs,
      };
    });

    const eSpecs: SubLayerEdgeSpec[] = (Array.isArray(raw.edges) ? raw.edges : [])
      .filter((re) => re.from && re.to)
      .map((re) => ({
        from: String(re.from),
        to: String(re.to),
        label: String(re.label || 'Flow').slice(0, 24),
      }));

    const built = buildSubLayer(
      `${arch.id}_l2nv${idx + 1}`,
      parentObj,
      2,
      String(raw.title || `${parentObj.name} Internals (L2)`).slice(0, 48),
      String(raw.description || `AI-designed internal architecture of ${parentObj.name}.`),
      specs,
      eSpecs,
      arch.domain
    );
    coveredParentIds.add(parentObj.id);
    allObjects.push(...built.objects);
    allConnections.push(...built.connections);
    subDiagrams.push(built.diagram);
    layersSummary.push({
      level: 2,
      name: built.diagram.name,
      parentName: parentObj.name,
      nodeCount: built.objects.length,
    });
  });

  // 2. Auto-attach rich L2 (+ L3!) internal diagrams for key uncovered L1 nodes
  // Prioritize Data Ingestion, Vector/Retriever, Agent, LLM & Reranker before generic gateways/services
  const priorityScore = (o: ModelObject): number => {
    const k = `${o.svgSlug ?? ''} ${o.name}`.toLowerCase();
    if (/(pdf|vtt|doc.*store|ingest|data.?handl|transcript)/.test(k)) return 100;
    if (/(vector|chroma|retriev|qdrant|pinecone|milvus)/.test(k)) return 95;
    if (/(agent|tool.?call)/.test(k)) return 90;
    if (/(llm|generator)/.test(k)) return 85;
    if (/(chunk)/.test(k)) return 82;
    if (/(rerank|cross.?encoder)/.test(k)) return 70;
    if (/(relational-database|payment|ledger|core)/.test(k)) return 60;
    if (/(api-gateway|load-balancer)/.test(k)) return 40;
    return 10;
  };
  const prioritizedL1 = [...l1Objects].sort((a, b) => priorityScore(b) - priorityScore(a));

  let autoCount = 0;
  for (const l1Obj of prioritizedL1) {
    if (autoCount >= 6) break;
    if (coveredParentIds.has(l1Obj.id)) continue;
    const tpl = pickTemplateForL1Node(l1Obj);
    if (!tpl) continue;

    const l2Prefix = `${arch.id}_l2_${autoCount + 1}`;
    const l2Built = buildSubLayer(
      l2Prefix,
      l1Obj,
      2,
      tpl.title,
      tpl.description,
      tpl.nodes,
      tpl.edges,
      arch.domain
    );
    coveredParentIds.add(l1Obj.id);
    autoCount++;
    allObjects.push(...l2Built.objects);
    allConnections.push(...l2Built.connections);
    subDiagrams.push(l2Built.diagram);
    layersSummary.push({
      level: 2,
      name: l2Built.diagram.name,
      parentName: l1Obj.name,
      nodeCount: l2Built.objects.length,
    });

    if (tpl.l3) {
      const targetSpec = l2Built.nodeSpecs.find((ns) => ns.key === tpl.l3!.targetNodeKey);
      const targetObj = l2Built.objects.find((o) => o.id === targetSpec?.objId);
      if (targetObj) {
        const l3Built = buildSubLayer(
          `${l2Prefix}_l3`,
          targetObj,
          3,
          tpl.l3.title,
          tpl.l3.description,
          tpl.l3.nodes,
          tpl.l3.edges,
          arch.domain
        );
        allObjects.push(...l3Built.objects);
        allConnections.push(...l3Built.connections);
        subDiagrams.push(l3Built.diagram);
        layersSummary.push({
          level: 3,
          name: l3Built.diagram.name,
          parentName: targetObj.name,
          nodeCount: l3Built.objects.length,
        });
      }
    }
  }

  return {
    ...arch,
    objects: allObjects,
    connections: allConnections,
    subDiagrams,
    doc: {
      ...arch.doc,
      layersSummary,
      manualTestGuide: [
        `Click any node showing an "L2 →" / "L3 →" badge to drill into its internal architecture (${subDiagrams.length} nested diagram(s) generated).`,
        ...arch.doc.manualTestGuide,
      ],
    },
  };
}
