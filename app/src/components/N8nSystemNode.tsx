import React from 'react';
import { AlertOctagon, CheckCircle2, PauseCircle } from 'lucide-react';
import type { SvgRuntimeState } from '../types';
import { AnimatedSystemIcon, type SystemIconKey } from './AnimatedSystemIcons';

export interface NodeVisualMeta {
  slug?: string;
  name: string;
  subtitle?: string;
  category?: string;
  group?: 'system-design' | 'dsa' | 'ai-ml';
  accent?: string;
  mode?: 'executable' | 'design_only';
  inPort?: string;
  outPort?: string;
}

export interface NodeVisualStyle {
  iconKey: SystemIconKey;
  color: string;
  bg: string;
  border: string;
}

const PALETTE = {
  coral: { color: '#7a8a00', bg: '#f7ffbf', border: '#d9ee45' },
  blue: { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  indigo: { color: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe' },
  teal: { color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
  emerald: { color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
  amber: { color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  purple: { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  rose: { color: '#e11d48', bg: '#fff1f2', border: '#fecdd3' },
  slate: { color: '#1f2937', bg: '#f3f4f6', border: '#d4d4d8' },
};

export function getNodeVisual(meta: NodeVisualMeta): NodeVisualStyle {
  const key = `${meta.slug ?? ''} ${meta.name} ${meta.category ?? ''}`.toLowerCase();
  const cat = (meta.category ?? '').toLowerCase();

  // Specific flagship System Design matches first
  if (/(load.?balanc|lb|reverse.?proxy|ingress)/.test(key)) return { iconKey: 'load-balancer', ...PALETTE.slate };
  if (/(rate.?limit|throttl|quota|token.?bucket|leaky.?bucket)/.test(key)) return { iconKey: 'rate-limiter', ...PALETTE.amber };
  if (/(circuit.?break|retry|failover|bulkhead|dead.?letter|dlq|chaos)/.test(key)) return { iconKey: 'circuit-breaker', ...PALETTE.rose };
  if (/(replica|sync|primary.?secondary|master.?slave)/.test(key)) return { iconKey: 'replication', ...PALETTE.amber };
  if (/(shard|partition|consistent.?hash)/.test(key)) return { iconKey: 'sharding', ...PALETTE.amber };
  if (/(distributed.?lock|mutex|semaphore|consensus|raft|paxos|leader|zk|zookeeper)/.test(key)) return { iconKey: 'distributed-lock', ...PALETTE.indigo };
  if (/(backup|restore|snapshot|recovery|checkpoint)/.test(key)) return { iconKey: 'backup-restore', ...PALETTE.teal };
  if (/(trace|span|jaeger|zipkin|opentelemetry|otel)/.test(key)) return { iconKey: 'trace-span', ...PALETTE.emerald };
  if (/(log|fluent|logstash|elk|loki|audit)/.test(key)) return { iconKey: 'log-aggregator', ...PALETTE.emerald };
  if (/(multi.?region|geo|active.?active|global.?dns|anycast)/.test(key)) return { iconKey: 'multi-region', ...PALETTE.blue };
  if (/(auth|oauth|jwt|oidc|sso|iam|secret|kms|mfa|rbac)/.test(key)) return { iconKey: 'auth-gateway', ...PALETTE.indigo };
  if (/(waf|firewall|ddos|tls|ssl|encrypt|zero.?trust)/.test(key)) return { iconKey: 'waf-firewall', ...PALETTE.rose };
  if (/(discover|registry|consul|etcd|service.?mesh|istio)/.test(key)) return { iconKey: 'service-discovery', ...PALETTE.indigo };
  if (/(gateway|api.?gateway|kong|envoy|endpoint|rest|grpc|graphql|bff)/.test(key)) return { iconKey: 'api-gateway', ...PALETTE.coral };
  if (/(cache|redis|memcache|cdn.?cache|write.?through|write.?back)/.test(key)) return { iconKey: 'cache-redis', ...PALETTE.teal };
  if (/(cdn|edge|cloudflare|fastly|dns)/.test(key)) return { iconKey: 'cdn-edge', ...PALETTE.blue };
  if (/(kafka|rabbit|sqs|queue|broker|stream|cdc)/.test(key)) return { iconKey: 'message-queue', ...PALETTE.coral };
  if (/(pubsub|pub.?sub|sns|event|webhook|socket|ws|notif|email|sms|push)/.test(key)) return { iconKey: 'event-bus', ...PALETTE.coral };
  if (/(vector|qdrant|pinecone|weaviate|milvus|faiss|chroma)/.test(key)) return { iconKey: 'vector-db', ...PALETTE.purple };
  if (/(embed|word2vec|bge|sentence.?trans)/.test(key)) return { iconKey: 'embedding', ...PALETTE.purple };
  if (/(postgres|mysql|mongo|sql|db|database|dynamo|cassandra|spanner|sqlite)/.test(key)) return { iconKey: 'database', ...PALETTE.amber };
  if (/(s3|blob|object.?stor|bucket|hdfs|nfs|file.?stor|storage|lake)/.test(key)) return { iconKey: 'object-storage', ...PALETTE.amber };
  if (/(search|elastic|solr|opensearch|bm25|inverted.?index)/.test(key)) return { iconKey: 'search-engine', ...PALETTE.teal };
  if (/(cron|schedul|timer|delay|batch|airflow)/.test(key)) return { iconKey: 'scheduler', ...PALETTE.slate };
  if (/(metric|monitor|observ|prometh|grafana|apm|alert|health|slo|sli)/.test(key)) return { iconKey: 'monitoring', ...PALETTE.emerald };

  // DSA specific matches
  if (/(binary.?search|two.?pointer|sliding.?window)/.test(key)) return { iconKey: 'binary-search', ...PALETTE.emerald };
  if (/(sort|merge.?sort|quick.?sort|heap.?sort|radix)/.test(key)) return { iconKey: 'sort-bars', ...PALETTE.emerald };
  if (/(hash.?map|hash.?table|bloom|lru|lfu|dictionary)/.test(key)) return { iconKey: 'hash-table', ...PALETTE.teal };
  if (/(stack|deque|priority.?queue|monotonic)/.test(key)) return { iconKey: 'stack-queue', ...PALETTE.emerald };
  if (/(linked.?list|skip.?list|doubly)/.test(key)) return { iconKey: 'linked-list', ...PALETTE.emerald };
  if (/(tree|bst|avl|trie|b.?tree|segment|fenwick|heap)/.test(key)) return { iconKey: 'binary-tree', ...PALETTE.emerald };
  if (/(graph|dijkstra|bfs|dfs|topological|union.?find|bellman|astar)/.test(key)) return { iconKey: 'graph-network', ...PALETTE.indigo };

  // Category-exact mapping for ALL 34 manifest categories (100% coverage!)
  if (cat.includes('agent')) return { iconKey: 'agent-loop', ...PALETTE.purple };
  if (cat.includes('rag')) return { iconKey: 'rag-pipeline', ...PALETTE.purple };
  if (cat.includes('transformer')) return { iconKey: 'transformer', ...PALETTE.purple };
  if (cat.includes('dl layer')) return { iconKey: 'dl-layers', ...PALETTE.indigo };
  if (cat.includes('cv')) return { iconKey: 'cv-vision', ...PALETTE.blue };
  if (cat.includes('nlp') || cat.includes('audio')) return { iconKey: 'nlp-audio', ...PALETTE.teal };
  if (cat.includes('cluster')) return { iconKey: 'clustering', ...PALETTE.purple };
  if (cat.includes('classif')) return { iconKey: 'classification', ...PALETTE.indigo };
  if (cat.includes('regress')) return { iconKey: 'regression', ...PALETTE.blue };
  if (cat.includes('anomal')) return { iconKey: 'anomaly-detect', ...PALETTE.rose };
  if (cat.includes('train')) return { iconKey: 'training-loop', ...PALETTE.emerald };
  if (cat.includes('guardrail')) return { iconKey: 'guardrail', ...PALETTE.rose };
  if (cat.includes('recsys')) return { iconKey: 'recsys', ...PALETTE.coral };
  if (cat.includes('eval') || cat.includes('xai')) return { iconKey: 'eval-xai', ...PALETTE.teal };
  if (cat.includes('feature')) return { iconKey: 'feature-store', ...PALETTE.amber };
  if (cat.includes('ingest')) return { iconKey: 'ingestion', ...PALETTE.blue };
  if (cat.includes('preprocess')) return { iconKey: 'preprocess', ...PALETTE.slate };
  if (cat.includes('dim reduce')) return { iconKey: 'dim-reduce', ...PALETTE.indigo };
  if (cat.includes('ts / rl') || cat.includes('time')) return { iconKey: 'ts-rl', ...PALETTE.coral };
  if (cat.includes('mlops')) return { iconKey: 'dag-workflow', ...PALETTE.blue };
  if (cat.includes('serving')) return { iconKey: 'microservice', ...PALETTE.emerald };
  if (cat.includes('llm')) return { iconKey: 'llm-ai', ...PALETTE.purple };
  if (cat.includes('trees') || cat.includes('graph')) return { iconKey: 'graph-network', ...PALETTE.indigo };
  if (cat.includes('data struct')) return { iconKey: 'hash-table', ...PALETTE.teal };
  if (cat.includes('algorithm')) return { iconKey: 'sort-bars', ...PALETTE.emerald };
  if (cat.includes('caching')) return { iconKey: 'cache-redis', ...PALETTE.teal };
  if (cat.includes('compute')) return { iconKey: 'microservice', ...PALETTE.emerald };
  if (cat.includes('database')) return { iconKey: 'database', ...PALETTE.amber };
  if (cat.includes('messaging')) return { iconKey: 'message-queue', ...PALETTE.coral };
  if (cat.includes('observ')) return { iconKey: 'monitoring', ...PALETTE.emerald };
  if (cat.includes('reliabil')) return { iconKey: 'circuit-breaker', ...PALETTE.rose };
  if (cat.includes('security')) return { iconKey: 'waf-firewall', ...PALETTE.rose };
  if (cat.includes('storage') || cat.includes('cdn')) return { iconKey: 'object-storage', ...PALETTE.amber };
  if (cat.includes('traffic') || cat.includes('api')) return { iconKey: 'api-gateway', ...PALETTE.coral };

  // Final group fallbacks
  if (meta.group === 'ai-ml') return { iconKey: 'llm-ai', ...PALETTE.purple };
  if (meta.group === 'dsa') return { iconKey: 'binary-tree', ...PALETTE.emerald };
  return { iconKey: 'microservice', ...PALETTE.blue };
}

export const N8nNodeIcon: React.FC<{
  meta: NodeVisualMeta;
  size?: 'sm' | 'md' | 'lg';
  state?: SvgRuntimeState;
}> = ({ meta, size = 'md', state = 'active' }) => {
  const { iconKey, color, bg, border } = getNodeVisual(meta);
  const boxCls =
    size === 'sm'
      ? 'h-9 w-9 rounded-lg'
      : size === 'lg'
      ? 'h-14 w-14 rounded-xl'
      : 'h-12 w-12 rounded-xl';
  const iconCls = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';

  return (
    <div
      className={`${boxCls} border flex items-center justify-center shrink-0 transition-transform`}
      style={{ backgroundColor: bg, borderColor: border }}
    >
      <AnimatedSystemIcon
        iconKey={iconKey}
        color={color}
        state={state}
        className={iconCls}
      />
    </div>
  );
};

interface N8nNodeCardProps {
  meta: NodeVisualMeta;
  state: SvgRuntimeState;
  selected?: boolean;
  compact?: boolean;
}

export const N8nNodeCard: React.FC<N8nNodeCardProps> = ({
  meta,
  state,
  selected = false,
  compact = false,
}) => {
  const { color } = getNodeVisual(meta);
  const isError = state === 'error';
  const isOff = state === 'off';

  const borderColor = isError
    ? '#ef4444'
    : selected
    ? '#e1ff00'
    : '#d4d4d8';

  return (
    <div className={`w-full flex flex-col items-center select-none ${isOff ? 'opacity-65' : ''}`}>
      {/* Iconic n8n White Rounded-Square Tile */}
      <div
        className={`relative bg-rock-925 rounded-2xl border-[1.5px] flex items-center justify-center transition-all ${
          compact ? 'w-[76px] h-[76px]' : 'w-[88px] h-[88px]'
        } ${
          selected
            ? 'shadow-[0_0_0_4px_rgba(225,255,0,0.35),0_8px_20px_rgba(0,0,0,0.08)]'
            : isError
            ? 'shadow-[0_0_0_3px_rgba(239,68,68,0.18),0_4px_12px_rgba(0,0,0,0.06)]'
            : 'shadow-[0_2px_8px_rgba(0,0,0,0.06)] group-hover:shadow-[0_6px_16px_rgba(0,0,0,0.1)]'
        }`}
        style={{ borderColor }}
      >
        {/* Subtle left n8n input connector nub */}
        <span
          className="absolute -left-[5px] top-1/2 -translate-y-1/2 w-2.5 h-3.5 rounded-sm bg-neutral-400 dark:bg-neutral-500 border border-white dark:border-neutral-800"
          aria-hidden
        />

        {/* Centered bold animated system design SVG */}
        <N8nNodeIcon meta={meta} size={compact ? 'md' : 'lg'} state={state} />

        {/* Subtle colored top accent bar for instant category scanning */}
        <span
          className="absolute top-0 left-4 right-4 h-[2.5px] rounded-b-full opacity-75"
          style={{ backgroundColor: isError ? '#ef4444' : isOff ? '#9ca3af' : color }}
        />

        {/* n8n Corner Execution Status Badge */}
        <span className="absolute bottom-1.5 right-1.5 flex items-center justify-center bg-rock-925 rounded-full">
          {state === 'active' && (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          )}
          {state === 'off' && (
            <PauseCircle className="w-3.5 h-3.5 text-neutral-400" />
          )}
          {state === 'error' && (
            <AlertOctagon className="w-3.5 h-3.5 text-red-500" />
          )}
        </span>
      </div>

      {/* n8n Signature External Label Below Tile */}
      <div className="mt-2 px-1 text-center w-full max-w-[144px]">
        <div className="text-[12px] font-semibold text-rock-50 leading-tight line-clamp-2">
          {meta.name}
        </div>
        {!compact && (
          <div className="mt-0.5 text-[10px] text-rock-400 truncate font-medium">
            {meta.mode === 'executable' ? 'SIM' : 'DESIGN'}
            {meta.inPort && meta.outPort ? ` · ${meta.inPort} → ${meta.outPort}` : ''}
          </div>
        )}
      </div>
    </div>
  );
};
