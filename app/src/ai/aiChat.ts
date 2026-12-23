import type { Diagram, ModelConnection, ModelObject } from '../types';
import type { SimulationResult } from '../simulation/engine';
import { resolveNodeBot } from '../simulation/bots';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source?: 'nvidia' | 'local';
}

export interface AiChatSession {
  id: string;
  title: string;
  workflowName: string;
  updatedAt: string;
  messages: AiChatMessage[];
}

export interface WorkflowChatContext {
  name: string;
  level: 1 | 2 | 3;
  nodeCount: number;
  edgeCount: number;
  summaryText: string;
}

const MAX_SESSIONS = 30;
const MAX_MESSAGES_PER_SESSION = 60;

export function getChatStorageKey(scopeId: string): string {
  return `sds-ai-chat-v1-${scopeId || 'guest'}`;
}

export function loadChatSessions(scopeId: string): AiChatSession[] {
  try {
    const raw = localStorage.getItem(getChatStorageKey(scopeId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is AiChatSession =>
        Boolean(s && typeof s.id === 'string' && Array.isArray(s.messages))
    );
  } catch {
    return [];
  }
}

export function saveChatSessions(scopeId: string, sessions: AiChatSession[]): void {
  try {
    const trimmed = sessions.slice(0, MAX_SESSIONS).map((s) => ({
      ...s,
      messages: s.messages.slice(-MAX_MESSAGES_PER_SESSION),
    }));
    localStorage.setItem(getChatStorageKey(scopeId), JSON.stringify(trimmed));
  } catch {
    // ignore storage quota errors
  }
}

export function buildWorkflowContext(
  diagram: Diagram,
  allObjects: ModelObject[],
  allConnections: ModelConnection[],
  simResult: SimulationResult | null
): WorkflowChatContext {
  const placedIds = new Set(diagram.placements.map((p) => p.objectId));
  const nodes = allObjects.filter((o) => placedIds.has(o.id));
  const objMap = new Map(nodes.map((n) => [n.id, n]));
  const edges = allConnections.filter(
    (c) => placedIds.has(c.sourceId) && placedIds.has(c.targetId)
  );

  const nodeLines = nodes.slice(0, 20).map((n) => {
    const bot = resolveNodeBot(n);
    const sim = simResult?.nodeResults[n.id];
    const simNote = sim
      ? ` | lastSim: ${sim.utilizationPct}% load, ${sim.latencyMs}ms, ${sim.status}`
      : '';
    return `- ${n.name} [bot: ${bot.label}]${n.description ? `: ${n.description.slice(0, 90)}` : ''}${simNote}`;
  });

  const edgeLines = edges.slice(0, 24).map((e) => {
    const src = objMap.get(e.sourceId)?.name ?? e.sourceId;
    const tgt = objMap.get(e.targetId)?.name ?? e.targetId;
    return `- ${src} -> ${tgt}${e.label ? ` (${e.label})` : ''}`;
  });

  const simSummary = simResult
    ? `\nLatest Simulation: peak=${simResult.peakRps} RPS, p95=${simResult.p95LatencyMs}ms, errorRate=${simResult.errorRatePct.toFixed(1)}%, cost=$${simResult.monthlyCostUsd}/mo, warnings=${simResult.warningCount}, overloaded/crashed=${simResult.crashedCount}.`
    : '\nLatest Simulation: Not run yet (evaluation is manual).';

  const summaryText = [
    `Active Diagram: "${diagram.name}" (Level L${diagram.level}, Domain: ${diagram.domain})`,
    diagram.description ? `Description: ${diagram.description}` : '',
    `Nodes (${nodes.length}):`,
    nodeLines.length > 0 ? nodeLines.join('\n') : '(empty canvas)',
    `Connections (${edges.length}):`,
    edgeLines.length > 0 ? edgeLines.join('\n') : '(no connections)',
    simSummary,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    name: diagram.name,
    level: diagram.level,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    summaryText,
  };
}

function buildLocalFallbackAnswer(question: string, ctx: WorkflowChatContext): string {
  const q = question.toLowerCase();
  if (/bottleneck|load|slow|scale|crash|error/.test(q)) {
    return [
      `Currently viewing **${ctx.name}** (L${ctx.level} · ${ctx.nodeCount} nodes, ${ctx.edgeCount} links).`,
      '',
      'To spot the real bottleneck accurately:',
      '1. Select any node (DB, Reranker, LLM, or API) and click **Run Bot Check** in the right inspector.',
      '2. Or click **Execute workflow** at the bottom-center and open **Easy Report**.',
      '3. High-utilization nodes (>75%) are the first to scale with more replicas, auto-scale, or caching.',
    ].join('\n');
  }
  if (/rag|chunk|embed|rerank|retriev|agent|tool/.test(q)) {
    return [
      'In this studio’s **Agentic RAG** pipeline:',
      '- **Chunker (`1000 / 150`)**: splits docs with 15% overlap so sentences don’t lose meaning.',
      '- **Embedder (`bge-small`)**: turns chunks into 384-d vectors for Chroma.',
      '- **Retriever (`fetch_k=10`)**: over-retrieves 10 candidates for high Recall@K.',
      '- **Cross-Encoder Reranker (`top_k=5`)**: scores `(query, chunk)` pairs for precision.',
      '- **Agent Router & Safety Gate**: caps tool calls (`max_steps=4`) and checks Scope/PII/Toxicity (`tol=0.02`).',
    ].join('\n');
  }
  if (/l1|l2|l3|layer|internal|drill/.test(q)) {
    return [
      'How layers work here:',
      '- **L1**: high-level system overview (services, stores, gateways).',
      '- **L2**: internal architecture inside a major component (e.g. Data Ingestion or Retrieval & Reranking).',
      '- **L3**: fine-grained mechanics inside an L2 step (e.g. Chunker windowing or Reranker scoring).',
      'Click any **L2 / L3 Internals ↗** badge on the canvas to drill down and test each layer manually.',
    ].join('\n');
  }
  return [
    `I’m answering in **local mode** right now for **${ctx.name}** (L${ctx.level} · ${ctx.nodeCount} nodes).`,
    '',
    'Try asking specifically about:',
    '- Explaining the current workflow step by step',
    '- How RAG chunking, retrieval, reranking, or agent tool calling works',
    '- How to spot bottlenecks and scale nodes manually',
  ].join('\n');
}

export async function askAiDoubt(
  history: AiChatMessage[],
  ctx: WorkflowChatContext
): Promise<{ content: string; source: 'nvidia' | 'local'; fallbackReason?: string }> {
  const systemPrompt = [
    'You are a friendly, expert System Design & Agentic RAG mentor embedded inside SystemDesign Studio.',
    'Answer the user’s doubts clearly, concisely, and practically in the SAME language the user writes (English or Hinglish/Hindi).',
    'Ground your answers in the live workflow context below whenever relevant.',
    'Keep answers crisp (bullet points or numbered steps when helpful) and avoid huge walls of text.',
    'Never claim you executed or modified the canvas — remind users evaluation is manual if they ask to test.',
    '',
    '--- CURRENT WORKFLOW CONTEXT ---',
    ctx.summaryText,
  ].join('\n');

  const recentMsgs = history.slice(-10).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 30000);
    const res = await fetch('/api/nvidia/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [{ role: 'system', content: systemPrompt }, ...recentMsgs],
        temperature: 0.35,
        max_tokens: 900,
      }),
    });
    window.clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      choices?: { message?: { content?: string | null } }[];
    };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error('Empty response from Nemotron');
    }
    return { content, source: 'nvidia' };
  } catch (err) {
    const lastUser = [...history].reverse().find((m) => m.role === 'user')?.content ?? '';
    return {
      content: buildLocalFallbackAnswer(lastUser, ctx),
      source: 'local',
      fallbackReason: err instanceof Error ? err.message : 'NVIDIA API unavailable',
    };
  }
}
