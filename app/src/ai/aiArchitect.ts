import type { Diagram, ModelConnection, ModelObject, NodeSimConfig, ObjectKind } from '../types';
import { arePortsCompatible } from '../data/svgRegistry';
import { attachInternalSubLayers, type RawLlmSubLayer } from './subLayers';

export interface GeneratedMiniDoc {
  summary: string;
  whyBuiltThisWay: string[];
  components: { name: string; role: string; whyNeeded: string }[];
  flowSteps: string[];
  manualTestGuide: string[];
  layersSummary?: { level: 1 | 2 | 3; name: string; parentName?: string; nodeCount: number }[];
}

export interface GeneratedArchitecture {
  id: string;
  title: string;
  domain: string;
  prompt: string;
  source?: 'nvidia' | 'local';
  modelName?: string;
  objects: ModelObject[];
  connections: ModelConnection[];
  diagram: Diagram;
  subDiagrams?: Diagram[];
  doc: GeneratedMiniDoc;
}

export const SAMPLE_AI_PROMPTS = [
  'WhatsApp-like real-time chat app',
  'UPI / bank payment system with fraud checks',
  'YouTube video upload and streaming platform',
  'Instagram photo feed and notifications',
  'URL shortener like Bitly for high read traffic',
  'AI RAG chatbot over company PDF documents',
];

interface BlueprintNodeSpec {
  key: string;
  slug: string;
  name: string;
  kind: ObjectKind;
  category: string;
  role: string;
  whyNeeded: string;
  inPort: string;
  outPort: string;
  accent: string;
  x: number;
  y: number;
  sim: NodeSimConfig;
  group?: 'system-design' | 'ai-ml';
  mode?: 'executable' | 'design_only';
}

interface BlueprintEdgeSpec {
  from: string;
  to: string;
  label: string;
}

interface DomainBlueprint {
  match: RegExp;
  title: (rawPrompt: string) => string;
  domain: string;
  summary: (rawPrompt: string) => string;
  whyBuiltThisWay: string[];
  nodes: BlueprintNodeSpec[];
  edges: BlueprintEdgeSpec[];
  flowName: string;
  flowSteps: string[];
  manualTestGuide: string[];
}

const NODE_W = 152;
const NODE_H = 128;

function cleanPromptTitle(prompt: string): string {
  const cleaned = prompt
    .replace(/^(design|build|make|create|generate|show|give|banao|bana|ek)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, '')
    .replace(/\b(system\s*design|architecture|workflow|diagram|app|platform|ka|ki|ke|for|with|mera|mere|ko)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'Custom System Architecture';
  return cleaned
    .split(' ')
    .slice(0, 4)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ') + ' System';
}

const BLUEPRINTS: DomainBlueprint[] = [
  // 1. Chat / Messaging (WhatsApp, Slack, Discord)
  {
    match: /(\bchat\b|whatsapp|telegram|slack|discord|messag|\bdm\b|inbox)/i,
    title: () => 'Real-Time Chat System',
    domain: 'Realtime Messaging',
    summary: () =>
      'Low-latency 1:1 and group messaging architecture using WebSocket gateways, presence cache, durable message storage, and async push notifications.',
    whyBuiltThisWay: [
      'WebSocket Gateway keeps persistent duplex connections so messages arrive in milliseconds without polling.',
      'Redis stores online presence & last-seen status with tiny TTL heartbeats instead of hammering the DB.',
      'Message Queue decouples offline push notifications so chat delivery never blocks on FCM/APNs.',
    ],
    nodes: [
      { key: 'lb', slug: 'load-balancer', name: 'L4/L7 Load Balancer', kind: 'system', category: 'Traffic / API', role: 'Distributes WebSocket & HTTP clients', whyNeeded: 'Spreads persistent socket connections evenly across gateways.', inPort: 'http', outPort: 'http', accent: '#1f2937', x: 60, y: 240, sim: { capacityRps: 5000, replicas: 2, baseLatencyMs: 4, autoScale: true } },
      { key: 'ws', slug: 'websocket-gateway', name: 'WebSocket Chat Gateway', kind: 'api', category: 'Traffic / API', role: 'Maintains live user connections', whyNeeded: 'Enables instant bidirectional message send & receive.', inPort: 'http', outPort: 'json', accent: '#7a8a00', x: 310, y: 240, sim: { capacityRps: 3500, replicas: 3, baseLatencyMs: 8, autoScale: true } },
      { key: 'auth', slug: 'auth-gateway', name: 'Auth Gateway (JWT)', kind: 'system', category: 'Security', role: 'Verifies user identity & tokens', whyNeeded: 'Ensures only authorized users join chats and groups.', inPort: 'http', outPort: 'http', accent: '#4f46e5', x: 310, y: 60, sim: { capacityRps: 4000, replicas: 2, baseLatencyMs: 10, autoScale: true } },
      { key: 'svc', slug: 'stateless-service', name: 'Chat & Group Service', kind: 'api', category: 'Compute', role: 'Validates membership & sequences IDs', whyNeeded: 'Central business rules for rooms, read receipts & fanout.', inPort: 'json', outPort: 'json', accent: '#0d9488', x: 570, y: 240, sim: { capacityRps: 2500, replicas: 3, baseLatencyMs: 14, autoScale: true } },
      { key: 'cache', slug: 'redis-cache', name: 'Redis Presence & Sessions', kind: 'database', category: 'Caching', role: 'Tracks online users & socket routing', whyNeeded: 'Sub-ms lookup to find which gateway holds a recipient.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 830, y: 80, sim: { capacityRps: 8000, replicas: 2, baseLatencyMs: 2, cacheHitRate: 0.92 } },
      { key: 'db', slug: 'relational-database', name: 'Messages Store (SQL/NoSQL)', kind: 'database', category: 'Database', role: 'Durably persists chat history', whyNeeded: 'Stores ordered messages, groups & delivery receipts safely.', inPort: 'sql', outPort: 'sql', accent: '#d97706', x: 830, y: 280, sim: { capacityRps: 2200, replicas: 2, baseLatencyMs: 12 } },
      { key: 'mq', slug: 'kafka-topic-partitions', name: 'Message Event Bus', kind: 'event', category: 'Messaging', role: 'Streams undelivered & push events', whyNeeded: 'Buffers bursts during group chats or network reconnects.', inPort: 'event', outPort: 'event', accent: '#7a8a00', x: 1090, y: 280, sim: { capacityRps: 6000, replicas: 3, baseLatencyMs: 5 } },
      { key: 'push', slug: 'background-worker', name: 'Push Notification Worker', kind: 'system', category: 'Compute', role: 'Delivers FCM/APNs offline alerts', whyNeeded: 'Keeps slow external mobile push calls off the hot chat path.', inPort: 'event', outPort: 'json', accent: '#059669', x: 1350, y: 280, sim: { capacityRps: 2500, replicas: 2, baseLatencyMs: 20, autoScale: true } },
    ],
    edges: [
      { from: 'lb', to: 'auth', label: 'Handshake Auth' },
      { from: 'lb', to: 'ws', label: 'Upgrade WS' },
      { from: 'ws', to: 'svc', label: 'Send Message' },
      { from: 'svc', to: 'cache', label: 'Lookup Online' },
      { from: 'svc', to: 'db', label: 'Save Message' },
      { from: 'db', to: 'mq', label: 'Offline Event' },
      { from: 'mq', to: 'push', label: 'Dispatch Push' },
    ],
    flowName: 'Send 1:1 Message Flow',
    flowSteps: [
      'Client authenticates via Auth Gateway and opens a persistent WebSocket.',
      'User sends a message; Chat Service validates membership and assigns ordered ID.',
      'Message saves durably to the Messages Store before acknowledging "sent".',
      'Redis checks if recipient is online for instant socket delivery.',
      'If offline, event flows to Kafka and Push Worker sends mobile notification.',
    ],
    manualTestGuide: [
      'Click any node (like Chat Service or Messages Store) and run "Bot Check" with 1,000 then 10,000 users.',
      'Press "Execute workflow" at the bottom to check full end-to-end throughput & latency.',
      'Open the "Easy Report" tab to spot which component hits high load first.',
    ],
  },

  // 2. Payment / UPI / Banking / Wallet
  {
    match: /(\bpay|upi|bank|wallet|fintech|transfer|ledger|stripe|razorpay|transaction)/i,
    title: () => 'Payment & Banking System',
    domain: 'FinTech / Ledger',
    summary: () =>
      'ACID-safe payment and transfer platform featuring rate limiting, idempotency locks in Redis, double-entry ledger DB, transactional outbox, and async risk/alert workers.',
    whyBuiltThisWay: [
      'Idempotency keys in Redis stop mobile network retries from charging or debiting a user twice.',
      'ACID Transactions ensure debit and credit either both succeed or both roll back together.',
      'Outbox + Kafka guarantees every confirmed payment triggers SMS alerts & fraud checks with zero lost events.',
    ],
    nodes: [
      { key: 'waf', slug: 'firewall-waf', name: 'WAF / DDoS Shield', kind: 'system', category: 'Security', role: 'Filters malicious & bot traffic', whyNeeded: 'Protects banking APIs before requests reach app servers.', inPort: 'http', outPort: 'http', accent: '#e11d48', x: 60, y: 240, sim: { capacityRps: 5000, replicas: 2, baseLatencyMs: 3 } },
      { key: 'gw', slug: 'api-gateway', name: 'API Gateway', kind: 'api', category: 'Traffic / API', role: 'Routes, verifies TLS & versions', whyNeeded: 'Single secure entry point for mobile/web banking clients.', inPort: 'http', outPort: 'http', accent: '#7a8a00', x: 300, y: 240, sim: { capacityRps: 3000, replicas: 3, baseLatencyMs: 7, autoScale: true } },
      { key: 'rl', slug: 'rate-limiter', name: 'Rate Limiter', kind: 'system', category: 'Reliability', role: 'Blocks OTP/transfer bursts', whyNeeded: 'Prevents brute-force attacks and spike overload.', inPort: 'http', outPort: 'http', accent: '#d97706', x: 540, y: 90, sim: { capacityRps: 3500, replicas: 2, baseLatencyMs: 2 } },
      { key: 'core', slug: 'acid-transactions', name: 'Payment Ledger Service', kind: 'api', category: 'Compute', role: 'Runs idempotent debit/credit logic', whyNeeded: 'Core authority enforcing balance invariants and state rules.', inPort: 'http', outPort: 'json', accent: '#4f46e5', x: 540, y: 280, sim: { capacityRps: 1500, replicas: 3, baseLatencyMs: 22, autoScale: true } },
      { key: 'redis', slug: 'redis-cache', name: 'Redis Idempotency Cache', kind: 'database', category: 'Caching', role: 'Deduplicates retried requests', whyNeeded: 'Prevents double-debits when clients retry timed-out calls.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 800, y: 90, sim: { capacityRps: 6000, replicas: 2, baseLatencyMs: 2, cacheHitRate: 0.9 } },
      { key: 'db', slug: 'relational-database', name: 'PostgreSQL ACID Ledger', kind: 'database', category: 'Database', role: 'Stores double-entry journal rows', whyNeeded: 'Strict serializable source of truth for money.', inPort: 'sql', outPort: 'sql', accent: '#d97706', x: 800, y: 280, sim: { capacityRps: 1600, replicas: 2, baseLatencyMs: 14 } },
      { key: 'cb', slug: 'circuit-breaker', name: 'Bank Rail Adapter', kind: 'api', category: 'Reliability', role: 'Guards external PSP/NPCI calls', whyNeeded: 'Fast-fails gracefully if an external bank rail goes down.', inPort: 'json', outPort: 'json', accent: '#e11d48', x: 800, y: 460, sim: { capacityRps: 1000, replicas: 2, baseLatencyMs: 55 } },
      { key: 'bus', slug: 'kafka-topic-partitions', name: 'Outbox Event Stream', kind: 'event', category: 'Messaging', role: 'Publishes committed tx events', whyNeeded: 'Reliably feeds alerts, receipts & fraud scoring.', inPort: 'event', outPort: 'event', accent: '#7a8a00', x: 1070, y: 280, sim: { capacityRps: 4000, replicas: 3, baseLatencyMs: 5 } },
      { key: 'notif', slug: 'rabbitmq-exchange', name: 'SMS & Alert Queue', kind: 'event', category: 'Messaging', role: 'Dispatches debit/credit alerts', whyNeeded: 'Handles retries & DLQ cleanly without blocking payments.', inPort: 'event', outPort: 'event', accent: '#d97706', x: 1330, y: 200, sim: { capacityRps: 2500, replicas: 2, baseLatencyMs: 14 } },
      { key: 'fraud', slug: 'isolation-forest', name: 'Fraud Scoring ML (Spec)', kind: 'bot', category: 'Anomaly', role: 'Scores anomalous velocity/geo', whyNeeded: 'Async risk review (marked Design-Only, skipped by load bot).', inPort: 'tabular', outPort: 'json', accent: '#d97706', x: 1330, y: 390, sim: { capacityRps: 1000, replicas: 1, baseLatencyMs: 25 }, group: 'ai-ml', mode: 'design_only' },
    ],
    edges: [
      { from: 'waf', to: 'gw', label: 'Filtered HTTPS' },
      { from: 'gw', to: 'rl', label: 'Check Quota' },
      { from: 'gw', to: 'core', label: 'POST /transfer' },
      { from: 'core', to: 'redis', label: 'Idempotency Key' },
      { from: 'core', to: 'db', label: 'ACID Debit/Credit' },
      { from: 'core', to: 'cb', label: 'Settle Rail' },
      { from: 'db', to: 'bus', label: 'Outbox CDC' },
      { from: 'bus', to: 'notif', label: 'Send SMS' },
      { from: 'bus', to: 'fraud', label: 'Risk Stream' },
    ],
    flowName: 'Safe Fund Transfer Flow',
    flowSteps: [
      'WAF and Rate Limiter block abusive traffic before reaching the Ledger.',
      'Payment Ledger checks Redis Idempotency-Key so retries never double-debit.',
      'PostgreSQL executes atomic debit + credit + outbox write in one transaction.',
      'Outbox CDC streams the committed event to Kafka.',
      'SMS Queue notifies both parties while Fraud ML checks anomalies asynchronously.',
    ],
    manualTestGuide: [
      'Notice the Fraud ML node is safely skipped during deterministic load testing.',
      'Test "PostgreSQL ACID Ledger" individually with 1,000 then 5,000 users in the right tab.',
      'Run "Execute workflow" → try Spike Burst to see where replicas need scaling.',
    ],
  },

  // 3. Video Streaming (YouTube, Netflix, Hotstar)
  {
    match: /(video|youtube|netflix|stream|hotstar|reels|tiktok|movie|\bvod\b|\bott\b)/i,
    title: () => 'Video Streaming Platform',
    domain: 'Media & CDN',
    summary: () =>
      'Scalable video upload, async encoding pipeline, object storage, and CDN edge delivery keeping playback smooth even under massive viewer spikes.',
    whyBuiltThisWay: [
      'CDN Edge caches video chunks right next to viewers, absorbing ~94% of traffic away from origin servers.',
      'Async Encoding Workers transcode uploads into 480p/720p/1080p/4K without slowing down the upload API.',
      'Metadata DB is strictly isolated from heavy video bytes so browsing stays fast during traffic surges.',
    ],
    nodes: [
      { key: 'cdn', slug: 'cdn-edge-cache', name: 'Global CDN Edge', kind: 'system', category: 'Storage / CDN', role: 'Serves cached video chunks', whyNeeded: 'Cuts buffering & saves origin bandwidth at scale.', inPort: 'any', outPort: 'any', accent: '#2563eb', x: 60, y: 240, sim: { capacityRps: 15000, replicas: 6, baseLatencyMs: 5, cacheHitRate: 0.94 } },
      { key: 'gw', slug: 'api-gateway', name: 'API Gateway', kind: 'api', category: 'Traffic / API', role: 'Routes playback, search & upload', whyNeeded: 'Enforces auth, signed URLs & client rate limits.', inPort: 'http', outPort: 'http', accent: '#7a8a00', x: 320, y: 240, sim: { capacityRps: 4000, replicas: 3, baseLatencyMs: 7, autoScale: true } },
      { key: 'meta', slug: 'stateless-service', name: 'Catalog & Playback API', kind: 'api', category: 'Compute', role: 'Returns metadata & signed stream URLs', whyNeeded: 'Separates lightweight control plane from video bytes.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 580, y: 120, sim: { capacityRps: 3500, replicas: 3, baseLatencyMs: 12, autoScale: true } },
      { key: 'cache', slug: 'redis-cache', name: 'Redis Metadata Cache', kind: 'database', category: 'Caching', role: 'Caches trending & video info', whyNeeded: 'Delivers home feed & title pages in sub-ms.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 850, y: 80, sim: { capacityRps: 8000, replicas: 2, baseLatencyMs: 2, cacheHitRate: 0.88 } },
      { key: 'db', slug: 'relational-database', name: 'Metadata & Users DB', kind: 'database', category: 'Database', role: 'Stores titles, channels & rights', whyNeeded: 'Authoritative store for accounts and video records.', inPort: 'sql', outPort: 'sql', accent: '#d97706', x: 850, y: 240, sim: { capacityRps: 2000, replicas: 2, baseLatencyMs: 12 } },
      { key: 'store', slug: 'object-storage', name: 'Object Storage (S3)', kind: 'bucket', category: 'Storage / CDN', role: 'Stores raw & encoded segments', whyNeeded: 'Low-cost durable storage for large video files.', inPort: 'any', outPort: 'any', accent: '#d97706', x: 580, y: 380, sim: { capacityRps: 4000, replicas: 3, baseLatencyMs: 25 } },
      { key: 'mq', slug: 'kafka-topic-partitions', name: 'Upload Job Queue', kind: 'event', category: 'Messaging', role: 'Triggers encoding after upload', whyNeeded: 'Queues bursts of creator uploads reliably.', inPort: 'event', outPort: 'event', accent: '#7a8a00', x: 850, y: 420, sim: { capacityRps: 3000, replicas: 2, baseLatencyMs: 6 } },
      { key: 'enc', slug: 'background-worker', name: 'Video Encoding Workers', kind: 'system', category: 'Compute', role: 'Transcodes adaptive HLS/DASH', whyNeeded: 'Generates smooth multi-quality variants in parallel.', inPort: 'event', outPort: 'any', accent: '#059669', x: 1120, y: 420, sim: { capacityRps: 600, replicas: 4, baseLatencyMs: 45, autoScale: true } },
    ],
    edges: [
      { from: 'cdn', to: 'gw', label: 'Cache Miss / API' },
      { from: 'gw', to: 'meta', label: 'Play / Browse' },
      { from: 'meta', to: 'cache', label: 'Fast Read' },
      { from: 'meta', to: 'db', label: 'Query Rights' },
      { from: 'gw', to: 'mq', label: 'Upload Event' },
      { from: 'mq', to: 'enc', label: 'Transcode Job' },
      { from: 'enc', to: 'store', label: 'Save HLS' },
    ],
    flowName: 'Stream Playback Flow',
    flowSteps: [
      'Viewer hits Play; Catalog API verifies rights and returns signed CDN URL.',
      'CDN Edge serves HLS/DASH segments from the closest cache location.',
      'Trending titles & metadata stay hot inside Redis Cache.',
      'Creators upload videos; the API pushes an Upload Event to the Job Queue.',
      'Encoding Workers transcode adaptive HLS/DASH variants and save them to Object Storage.',
    ],
    manualTestGuide: [
      'Try selecting "Global CDN Edge" and running Bot Check with 10,000 viewers.',
      'Click "Execute workflow" to test how cache hits protect your origin DB.',
    ],
  },

  // 4. URL Shortener (Bitly, TinyURL)
  {
    match: /(\burl\b|short|bitly|tinyurl|redirect|\blink\b)/i,
    title: () => 'URL Shortener (Bitly-like)',
    domain: 'Read-Heavy Web',
    summary: () =>
      'High-throughput link shortening and 301/302 redirect service optimized for 100:1 read-heavy traffic using Redis cache and key-range/hash storage.',
    whyBuiltThisWay: [
      'Read traffic vastly exceeds writes — Redis serves 95%+ of redirects in under 3ms without hitting DB.',
      'Rate Limiter stops link-spam bots from exhausting short-code generation capacity.',
      'Analytics clicks stream asynchronously to Kafka so redirects never slow down.',
    ],
    nodes: [
      { key: 'rl', slug: 'rate-limiter', name: 'Rate Limiter', kind: 'system', category: 'Reliability', role: 'Blocks spam link creation', whyNeeded: 'Protects API from abuse bursts.', inPort: 'http', outPort: 'http', accent: '#d97706', x: 60, y: 240, sim: { capacityRps: 6000, replicas: 2, baseLatencyMs: 2 } },
      { key: 'gw', slug: 'api-gateway', name: 'Redirect & API Gateway', kind: 'api', category: 'Traffic / API', role: 'Routes GET /:code & POST /shorten', whyNeeded: 'Fast edge HTTP routing and TLS termination.', inPort: 'http', outPort: 'http', accent: '#7a8a00', x: 310, y: 240, sim: { capacityRps: 5000, replicas: 3, baseLatencyMs: 5, autoScale: true } },
      { key: 'svc', slug: 'stateless-service', name: 'Shortener Service', kind: 'api', category: 'Compute', role: 'Generates Base62 short keys', whyNeeded: 'Stateless horizontal scaling for bursts.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 570, y: 240, sim: { capacityRps: 4000, replicas: 3, baseLatencyMs: 6, autoScale: true } },
      { key: 'cache', slug: 'redis-cache', name: 'Redis Hot-Link Cache', kind: 'database', category: 'Caching', role: 'Stores popular code → URL pairs', whyNeeded: 'Handles 95%+ of reads in <3ms.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 840, y: 110, sim: { capacityRps: 12000, replicas: 2, baseLatencyMs: 2, cacheHitRate: 0.95 } },
      { key: 'db', slug: 'relational-database', name: 'URL Mapping DB', kind: 'database', category: 'Database', role: 'Durable short_code → long_url table', whyNeeded: 'Unique constraint ensures zero code collisions.', inPort: 'sql', outPort: 'sql', accent: '#d97706', x: 840, y: 310, sim: { capacityRps: 2500, replicas: 2, baseLatencyMs: 10 } },
      { key: 'bus', slug: 'kafka-topic-partitions', name: 'Click Analytics Stream', kind: 'event', category: 'Messaging', role: 'Records clicks asynchronously', whyNeeded: 'Keeps redirect latency zero-overhead for tracking.', inPort: 'event', outPort: 'event', accent: '#7a8a00', x: 1110, y: 240, sim: { capacityRps: 8000, replicas: 2, baseLatencyMs: 4 } },
      { key: 'obs', slug: 'dashboards', name: 'Click Dashboards', kind: 'uiview', category: 'Observability', role: 'Shows link hits, referrers & geo', whyNeeded: 'Gives creators real-time click insights.', inPort: 'event', outPort: 'json', accent: '#059669', x: 1360, y: 240, sim: { capacityRps: 3000, replicas: 1, baseLatencyMs: 8 } },
    ],
    edges: [
      { from: 'rl', to: 'gw', label: 'Allowed HTTP' },
      { from: 'gw', to: 'svc', label: 'GET /:code' },
      { from: 'svc', to: 'cache', label: 'Lookup First' },
      { from: 'svc', to: 'db', label: 'Miss / Save' },
      { from: 'svc', to: 'bus', label: 'Emit Click' },
      { from: 'bus', to: 'obs', label: 'Aggregate' },
    ],
    flowName: 'Fast Redirect Flow',
    flowSteps: [
      'Rate Limiter lets normal traffic reach the Redirect Gateway.',
      'Shortener checks Redis Hot-Link Cache first for instant 302 redirect.',
      'Only cache misses query the durable URL Mapping DB (then populate Redis).',
      'Click analytics fire asynchronously into Kafka so users never wait.',
    ],
    manualTestGuide: [
      'Try setting Read Ratio to 95% inside Execute workflow and test 10,000 users.',
      'Check Redis Hot-Link Cache individually to see how cache hit rate saves the DB.',
    ],
  },

  // 5. AI RAG / Chatbot / Knowledge Assistant
  {
    match: /(\brag\b|\bllm\b|chatbot|copilot|assistant|\bpdf\b|knowledge|\bgpt\b|claude|gemini|\bagent\b|\bai\b)/i,
    title: () => 'AI RAG Chatbot System',
    domain: 'GenAI / RAG',
    summary: () =>
      'Document Q&A architecture combining auth/rate limits, semantic caching, ingestion workers, vector search, and grounded LLM generation with guardrails.',
    whyBuiltThisWay: [
      'Semantic Cache in Redis returns instant answers for repeated questions — slashing LLM API cost.',
      'Async ingestion workers chunk & embed PDFs offline so uploads never time out.',
      'Core API Gateway + Rate Limiter protect expensive LLM token budgets from abuse.',
    ],
    nodes: [
      { key: 'gw', slug: 'api-gateway', name: 'API Gateway', kind: 'api', category: 'Traffic / API', role: 'Auth, CORS & request routing', whyNeeded: 'Single secure gateway for chat UI & API clients.', inPort: 'http', outPort: 'http', accent: '#7a8a00', x: 60, y: 240, sim: { capacityRps: 2500, replicas: 2, baseLatencyMs: 7, autoScale: true } },
      { key: 'agent', slug: 'stateless-service', name: 'Agent Router & Tool Caller', kind: 'api', category: 'Compute', role: 'Routes query to Retriever & tools', whyNeeded: 'Caps tool-call loops (max_steps=4) with 429 retry backoff.', inPort: 'http', outPort: 'json', accent: '#7c3aed', x: 300, y: 240, sim: { capacityRps: 650, replicas: 2, baseLatencyMs: 28, autoScale: true } },
      { key: 'cache', slug: 'redis-cache', name: 'Redis Semantic Cache', kind: 'database', category: 'Caching', role: 'Caches repeated Q&A answers', whyNeeded: 'Saves LLM cost and returns FAQs in <5ms.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 560, y: 80, sim: { capacityRps: 5000, replicas: 2, baseLatencyMs: 3, cacheHitRate: 0.72 } },
      { key: 'vec', slug: 'vector-database', name: 'Retriever Tool (fetch_k=10)', kind: 'database', category: 'RAG Pipeline', role: 'Bi-encoder top-10 Chroma search', whyNeeded: 'Over-retrieves candidates for high Recall@K.', inPort: 'json', outPort: 'json', accent: '#2563eb', x: 560, y: 250, sim: { capacityRps: 750, replicas: 2, baseLatencyMs: 22 } },
      { key: 'rr', slug: 'stateless-service', name: 'Cross-Encoder Reranker', kind: 'api', category: 'Compute', role: 'Reranks 10 candidates → top_k=5', whyNeeded: 'Boosts Context Precision with MiniLM-L-6-v2 scoring.', inPort: 'json', outPort: 'text', accent: '#6d28d9', x: 820, y: 250, sim: { capacityRps: 320, replicas: 2, baseLatencyMs: 65, autoScale: true } },
      { key: 'llm', slug: 'llm-foundation-model', name: 'Grounded LLM Generator', kind: 'bot', category: 'LLM Core', role: 'Generates cited grounded answers', whyNeeded: 'Guarded by Faithfulness & Relevancy (tol=0.05).', inPort: 'text', outPort: 'text', accent: '#7c3aed', x: 1080, y: 250, sim: { capacityRps: 180, replicas: 2, baseLatencyMs: 240, autoScale: true } },
      { key: 'gate', slug: 'rate-limiter', name: 'Safety & Eval Gate', kind: 'system', category: 'Security', role: 'Checks Scope, PII & Toxicity', whyNeeded: 'Hard safety gates (tol=0.02) before sending to user.', inPort: 'text', outPort: 'json', accent: '#e11d48', x: 1330, y: 250, sim: { capacityRps: 1800, replicas: 2, baseLatencyMs: 12, autoScale: true } },
      { key: 'store', slug: 'object-storage', name: 'PDF & VTT Store', kind: 'bucket', category: 'Storage / CDN', role: 'Stores uploaded source files', whyNeeded: 'Durable home for raw company PDFs & transcripts.', inPort: 'any', outPort: 'any', accent: '#d97706', x: 60, y: 440, sim: { capacityRps: 2000, replicas: 2, baseLatencyMs: 20 } },
      { key: 'chunk', slug: 'background-worker', name: 'Document Chunker (1000/150)', kind: 'system', category: 'Compute', role: 'Splits docs into overlapping chunks', whyNeeded: 'RecursiveTextSplitter preserves cross-sentence meaning.', inPort: 'any', outPort: 'text', accent: '#059669', x: 300, y: 440, sim: { capacityRps: 950, replicas: 2, baseLatencyMs: 14, autoScale: true } },
      { key: 'emb', slug: 'stateless-service', name: 'Embedding Encoder (bge-small)', kind: 'api', category: 'Compute', role: 'Encodes 384-d vectors in batches', whyNeeded: 'Consistent embeddings keep Chroma retrieval accurate.', inPort: 'text', outPort: 'json', accent: '#7c3aed', x: 560, y: 440, sim: { capacityRps: 420, replicas: 2, baseLatencyMs: 38, autoScale: true } },
    ],
    edges: [
      { from: 'gw', to: 'agent', label: 'Ask Question' },
      { from: 'agent', to: 'cache', label: 'Check Cache' },
      { from: 'agent', to: 'vec', label: 'Call Retriever' },
      { from: 'vec', to: 'rr', label: '10 Candidates' },
      { from: 'rr', to: 'llm', label: 'Top-5 Context' },
      { from: 'llm', to: 'gate', label: 'Draft Answer' },
      { from: 'store', to: 'chunk', label: 'Load PDF/VTT' },
      { from: 'chunk', to: 'emb', label: '1000/150 Chunks' },
      { from: 'emb', to: 'vec', label: 'Upsert 384-d' },
    ],
    flowName: 'Agentic RAG Question → Answer Flow',
    flowSteps: [
      'User submits a question through API Gateway to the Agent Router & Tool Caller.',
      'Agent checks Redis Semantic Cache first for instant FAQ hit.',
      'On miss, calls Retriever Tool (fetch_k=10), then Cross-Encoder Reranker keeps top_k=5.',
      'Grounded LLM answers; Safety & Eval Gate checks Scope, PII & Toxicity (tol=0.02).',
      'New PDFs flow offline: Store → Chunker (1000/150) → Embedder (384-d) → Vector DB.',
    ],
    manualTestGuide: [
      'Click Chunker, Embedder, Retriever, Reranker, LLM or Agent Router → run "Bot Check" individually.',
      'Press "Execute workflow" to inspect full pipeline latency, cost & Easy Report bottlenecks.',
    ],
  },

  // 6. Social Feed (Instagram, X/Twitter, LinkedIn)
  {
    match: /(social|instagram|twitter|x\.com|\bfeed\b|facebook|linkedin|\bpost\b|photo|reddit)/i,
    title: () => 'Social Feed & Media System',
    domain: 'Social Media',
    summary: () =>
      'Read-heavy social feed architecture combining CDN image delivery, Redis timeline cache, relational post DB, and async fanout workers.',
    whyBuiltThisWay: [
      'CDN serves photos/thumbnails directly from the edge so origin compute stays lean.',
      'Redis stores pre-computed home timelines so feeds load instantly on scroll.',
      'Kafka fanout pushes new posts into followers’ feeds asynchronously.',
    ],
    nodes: [
      { key: 'cdn', slug: 'cdn-edge-cache', name: 'Media CDN Edge', kind: 'system', category: 'Storage / CDN', role: 'Serves images & static assets', whyNeeded: 'Handles heavy image bandwidth close to users.', inPort: 'any', outPort: 'any', accent: '#2563eb', x: 60, y: 120, sim: { capacityRps: 12000, replicas: 4, baseLatencyMs: 6, cacheHitRate: 0.92 } },
      { key: 'gw', slug: 'api-gateway', name: 'API Gateway', kind: 'api', category: 'Traffic / API', role: 'Routes feed, likes & post uploads', whyNeeded: 'Auth, throttling & clean client entry point.', inPort: 'http', outPort: 'http', accent: '#7a8a00', x: 60, y: 310, sim: { capacityRps: 3500, replicas: 3, baseLatencyMs: 7, autoScale: true } },
      { key: 'feed', slug: 'stateless-service', name: 'Feed & Post Service', kind: 'api', category: 'Compute', role: 'Creates posts & builds timelines', whyNeeded: 'Stateless API scaling smoothly during peak hours.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 350, y: 260, sim: { capacityRps: 2800, replicas: 3, baseLatencyMs: 14, autoScale: true } },
      { key: 'cache', slug: 'redis-cache', name: 'Redis Timeline Cache', kind: 'database', category: 'Caching', role: 'Holds hot user feed lists', whyNeeded: 'Delivers fast scrolling feeds without heavy SQL joins.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 650, y: 100, sim: { capacityRps: 8000, replicas: 2, baseLatencyMs: 2, cacheHitRate: 0.87 } },
      { key: 'db', slug: 'relational-database', name: 'Posts & Follow Graph DB', kind: 'database', category: 'Database', role: 'Stores users, posts, likes & follows', whyNeeded: 'Durable relational source of truth.', inPort: 'sql', outPort: 'sql', accent: '#d97706', x: 650, y: 280, sim: { capacityRps: 2000, replicas: 2, baseLatencyMs: 13 } },
      { key: 'store', slug: 'object-storage', name: 'Photo Blob Storage', kind: 'bucket', category: 'Storage / CDN', role: 'Stores original & resized media', whyNeeded: 'Cheap scalable storage for billions of images.', inPort: 'any', outPort: 'any', accent: '#d97706', x: 650, y: 450, sim: { capacityRps: 3500, replicas: 2, baseLatencyMs: 22 } },
      { key: 'bus', slug: 'kafka-topic-partitions', name: 'Fanout Event Stream', kind: 'event', category: 'Messaging', role: 'Broadcasts new post & like events', whyNeeded: 'Decouples post creation from follower delivery.', inPort: 'event', outPort: 'event', accent: '#7a8a00', x: 960, y: 280, sim: { capacityRps: 6000, replicas: 3, baseLatencyMs: 5 } },
      { key: 'worker', slug: 'background-worker', name: 'Feed Fanout Worker', kind: 'system', category: 'Compute', role: 'Updates follower caches & alerts', whyNeeded: 'Handles heavy fanout work in the background.', inPort: 'event', outPort: 'json', accent: '#059669', x: 1240, y: 280, sim: { capacityRps: 3000, replicas: 3, baseLatencyMs: 18, autoScale: true } },
    ],
    edges: [
      { from: 'gw', to: 'feed', label: 'GET /feed · POST' },
      { from: 'feed', to: 'cache', label: 'Read Timeline' },
      { from: 'feed', to: 'db', label: 'Save Post' },
      { from: 'feed', to: 'store', label: 'Upload Photo' },
      { from: 'store', to: 'cdn', label: 'Edge Fill' },
      { from: 'db', to: 'bus', label: 'PostCreated' },
      { from: 'bus', to: 'worker', label: 'Fanout & Notify' },
    ],
    flowName: 'Publish Post & Fanout Flow',
    flowSteps: [
      'User uploads photo (stored in Object Storage & cached at Media CDN Edge).',
      'Feed Service saves post metadata to Posts DB and emits PostCreated event.',
      'Kafka streams the event to Fanout Workers asynchronously.',
      'Workers update followers’ Redis Timeline caches and trigger notifications.',
    ],
    manualTestGuide: [
      'Test "Feed & Post Service" and "Posts & Follow Graph DB" manually with 2,000–10,000 users.',
      'Run "Execute workflow" → Spike Burst to see how CDN & Redis protect the DB.',
    ],
  },
];

// Universal dynamic fallback blueprint for ANY custom XYZ prompt!
function buildCustomBlueprint(prompt: string): GeneratedArchitecture {
  const title = cleanPromptTitle(prompt);
  const id = `ai-${Date.now()}`;

  const nodes: BlueprintNodeSpec[] = [
    { key: 'lb', slug: 'load-balancer', name: 'Load Balancer', kind: 'system', category: 'Traffic / API', role: `Entry load balancer for ${title}`, whyNeeded: 'Spreads incoming user requests evenly across healthy servers.', inPort: 'http', outPort: 'http', accent: '#1f2937', x: 60, y: 240, sim: { capacityRps: 4000, replicas: 2, baseLatencyMs: 5, autoScale: true } },
    { key: 'gw', slug: 'api-gateway', name: 'API Gateway', kind: 'api', category: 'Traffic / API', role: 'Auth, routing & rate limits', whyNeeded: 'Protects internal services and simplifies client API calls.', inPort: 'http', outPort: 'http', accent: '#7a8a00', x: 300, y: 240, sim: { capacityRps: 3000, replicas: 2, baseLatencyMs: 8, autoScale: true } },
    { key: 'auth', slug: 'auth-gateway', name: 'Auth Service (JWT)', kind: 'system', category: 'Security', role: 'Verifies login & user roles', whyNeeded: 'Keeps user accounts and private operations protected.', inPort: 'http', outPort: 'http', accent: '#4f46e5', x: 300, y: 60, sim: { capacityRps: 3000, replicas: 2, baseLatencyMs: 11, autoScale: true } },
    { key: 'core', slug: 'stateless-service', name: `${title.replace(/ System$/, '')} Core API`, kind: 'api', category: 'Compute', role: `Main business logic for ${prompt.slice(0, 40)}`, whyNeeded: 'Stateless compute layer that scales horizontally with traffic.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 560, y: 240, sim: { capacityRps: 2000, replicas: 3, baseLatencyMs: 18, autoScale: true } },
    { key: 'cache', slug: 'redis-cache', name: 'Redis Cache', kind: 'database', category: 'Caching', role: 'Caches frequent reads & sessions', whyNeeded: 'Makes repeated lookups ~10x faster and lowers DB load.', inPort: 'http', outPort: 'json', accent: '#0d9488', x: 830, y: 80, sim: { capacityRps: 6000, replicas: 2, baseLatencyMs: 3, cacheHitRate: 0.85 } },
    { key: 'db', slug: 'relational-database', name: 'Primary Database (SQL)', kind: 'database', category: 'Database', role: 'Stores permanent application data', whyNeeded: 'ACID source of truth for users, records & transactions.', inPort: 'sql', outPort: 'sql', accent: '#d97706', x: 830, y: 270, sim: { capacityRps: 1800, replicas: 2, baseLatencyMs: 13 } },
    { key: 'mq', slug: 'kafka-topic-partitions', name: 'Event Queue', kind: 'event', category: 'Messaging', role: 'Buffers async tasks & alerts', whyNeeded: 'Decouples slow jobs (emails, reports) from user requests.', inPort: 'event', outPort: 'event', accent: '#7a8a00', x: 1100, y: 270, sim: { capacityRps: 4500, replicas: 2, baseLatencyMs: 5 } },
    { key: 'worker', slug: 'background-worker', name: 'Async Worker', kind: 'system', category: 'Compute', role: 'Runs background jobs & alerts', whyNeeded: 'Keeps user-facing response times fast under bursts.', inPort: 'event', outPort: 'json', accent: '#059669', x: 1350, y: 270, sim: { capacityRps: 1500, replicas: 2, baseLatencyMs: 22, autoScale: true } },
  ];

  const edges: BlueprintEdgeSpec[] = [
    { from: 'lb', to: 'gw', label: 'Route HTTPS' },
    { from: 'gw', to: 'auth', label: 'Verify Token' },
    { from: 'gw', to: 'core', label: 'API Request' },
    { from: 'core', to: 'cache', label: 'Check Cache' },
    { from: 'core', to: 'db', label: 'Read / Write' },
    { from: 'db', to: 'mq', label: 'Emit Event' },
    { from: 'mq', to: 'worker', label: 'Process Async' },
  ];

  return materializeBlueprint(
    id,
    title,
    'Custom Blueprint',
    prompt,
    `Scalable, beginner-friendly reference architecture tailored for "${prompt}" with load balancing, authentication, stateless compute, Redis caching, ACID database, and async background workers.`,
    [
      'Stateless Core API lets you add more replicas easily whenever traffic grows.',
      'Redis Cache keeps common reads sub-millisecond so your database never gets overwhelmed.',
      'Event Queue + Async Worker handle slow work (emails, reports, exports) in the background.',
    ],
    nodes,
    edges,
    'End-to-End Request Flow',
    [
      'User request enters via Load Balancer and API Gateway.',
      'Auth Service validates user login & permissions.',
      'Core API checks Redis Cache first; misses query the Primary Database.',
      'Changes publish an event to the Event Queue for Async Workers.',
    ],
    [
      'Click any node → "Run Bot Check" on the right panel to test it individually.',
      'Click "Execute workflow" at the bottom-center to simulate 1,000 or 10,000 users.',
      'Open "Easy Report" to read the grade, bottlenecks & 1-click scaling fixes.',
    ]
  );
}

function materializeBlueprint(
  id: string,
  title: string,
  domain: string,
  prompt: string,
  summary: string,
  whyBuiltThisWay: string[],
  nodes: BlueprintNodeSpec[],
  edges: BlueprintEdgeSpec[],
  flowName: string,
  flowSteps: string[],
  manualTestGuide: string[]
): GeneratedArchitecture {
  const idMap = new Map<string, string>();
  const prefix = `ai_${id.slice(-5)}_`;

  const objects: ModelObject[] = nodes.map((n) => {
    const objId = `${prefix}${n.key}`;
    idMap.set(n.key, objId);
    return {
      id: objId,
      name: n.name,
      kind: n.kind,
      level: 1,
      description: n.role,
      status: 'live',
      tags: ['ai-generated', n.category.toLowerCase().replace(/\s+/g, '-')],
      technology: [n.category],
      links: [],
      updatedAt: 'Generated by AI Head',
      svgSlug: n.slug,
      runtimeState: 'active',
      nodeMode: n.mode ?? 'executable',
      inPortType: n.inPort,
      outPortType: n.outPort,
      registryCategory: n.category,
      registryGroup: n.group ?? 'system-design',
      accentColor: n.accent,
      simConfig: n.sim,
    };
  });

  const connections: ModelConnection[] = edges.map((e, i) => ({
    id: `${prefix}e${i + 1}`,
    sourceId: idMap.get(e.from)!,
    targetId: idMap.get(e.to)!,
    label: e.label,
    description: e.label,
    technology: [],
    direction: 'one-way',
    status: 'live',
    tags: ['ai-generated'],
  }));

  const diagram: Diagram = {
    id: `diag-${id}`,
    name: title,
    level: 1,
    domain,
    description: summary,
    lastEdited: 'Generated just now',
    pinned: true,
    placements: nodes.map((n) => ({
      objectId: idMap.get(n.key)!,
      x: n.x,
      y: n.y,
      width: NODE_W,
      height: NODE_H,
    })),
    comments: [
      {
        id: `${prefix}c1`,
        x: Math.round((nodes[0]?.x ?? 60) + 20),
        y: Math.round((nodes[0]?.y ?? 240) - 34),
        author: 'AI Architect Head',
        text: `Generated for: "${prompt}". Click any node → Run Bot Check, or press Execute workflow below to evaluate manually.`,
        createdAt: 'Now',
        resolved: false,
        replies: [],
      },
    ],
    flows: [
      {
        id: `${prefix}flow1`,
        name: flowName,
        description: summary,
        steps: flowSteps.map((desc, idx) => ({
          id: `${prefix}fs${idx + 1}`,
          order: idx + 1,
          connectionId: connections[Math.min(idx, connections.length - 1)].id,
          description: desc,
        })),
      },
    ],
  };

  return {
    id,
    title,
    domain,
    prompt,
    source: 'local',
    objects,
    connections,
    diagram,
    doc: {
      summary,
      whyBuiltThisWay,
      components: nodes.map((n) => ({
        name: n.name,
        role: n.role,
        whyNeeded: n.whyNeeded,
      })),
      flowSteps,
      manualTestGuide,
    },
  };
}

const ALLOWED_SLUGS: Record<string, { category: string; kind: ObjectKind; accent: string; inPort: string; outPort: string; group?: 'system-design' | 'ai-ml'; mode?: 'executable' | 'design_only' }> = {
  'cdn-edge-cache': { category: 'Storage / CDN', kind: 'system', accent: '#2563eb', inPort: 'any', outPort: 'any' },
  'firewall-waf': { category: 'Security', kind: 'system', accent: '#e11d48', inPort: 'http', outPort: 'http' },
  'load-balancer': { category: 'Traffic / API', kind: 'system', accent: '#1f2937', inPort: 'http', outPort: 'http' },
  'api-gateway': { category: 'Traffic / API', kind: 'api', accent: '#7a8a00', inPort: 'http', outPort: 'http' },
  'auth-gateway': { category: 'Security', kind: 'system', accent: '#4f46e5', inPort: 'http', outPort: 'http' },
  'rate-limiter': { category: 'Reliability', kind: 'system', accent: '#d97706', inPort: 'http', outPort: 'http' },
  'circuit-breaker': { category: 'Reliability', kind: 'api', accent: '#e11d48', inPort: 'json', outPort: 'json' },
  'websocket-gateway': { category: 'Traffic / API', kind: 'api', accent: '#7a8a00', inPort: 'http', outPort: 'json' },
  'stateless-service': { category: 'Compute', kind: 'api', accent: '#0d9488', inPort: 'http', outPort: 'json' },
  'acid-transactions': { category: 'Compute', kind: 'api', accent: '#4f46e5', inPort: 'http', outPort: 'json' },
  'background-worker': { category: 'Compute', kind: 'system', accent: '#059669', inPort: 'event', outPort: 'json' },
  'redis-cache': { category: 'Caching', kind: 'database', accent: '#0d9488', inPort: 'http', outPort: 'json' },
  'relational-database': { category: 'Database', kind: 'database', accent: '#d97706', inPort: 'sql', outPort: 'sql' },
  'object-storage': { category: 'Storage / CDN', kind: 'bucket', accent: '#d97706', inPort: 'any', outPort: 'any' },
  'kafka-topic-partitions': { category: 'Messaging', kind: 'event', accent: '#7a8a00', inPort: 'event', outPort: 'event' },
  'rabbitmq-exchange': { category: 'Messaging', kind: 'event', accent: '#d97706', inPort: 'event', outPort: 'event' },
  'dashboards': { category: 'Observability', kind: 'uiview', accent: '#059669', inPort: 'event', outPort: 'json' },
  'vector-database': { category: 'RAG Pipeline', kind: 'database', accent: '#7c3aed', inPort: 'text', outPort: 'embedding', group: 'ai-ml', mode: 'design_only' },
  'llm-foundation-model': { category: 'LLM Core', kind: 'bot', accent: '#7c3aed', inPort: 'text', outPort: 'text', group: 'ai-ml', mode: 'design_only' },
  'isolation-forest': { category: 'Anomaly', kind: 'bot', accent: '#d97706', inPort: 'tabular', outPort: 'json', group: 'ai-ml', mode: 'design_only' },
};

const VALID_PORTS = new Set(['http', 'json', 'event', 'sql', 'text', 'tabular', 'embedding', 'any']);

function pickSafeSlug(rawSlug: string | undefined, name: string): string {
  if (rawSlug && ALLOWED_SLUGS[rawSlug]) return rawSlug;
  const hay = `${rawSlug ?? ''} ${name}`.toLowerCase();
  if (/cdn|edge/.test(hay)) return 'cdn-edge-cache';
  if (/waf|firewall|ddos/.test(hay)) return 'firewall-waf';
  if (/load\s*bal/.test(hay)) return 'load-balancer';
  if (/auth|jwt|oauth|login/.test(hay)) return 'auth-gateway';
  if (/rate\s*limit|throttl/.test(hay)) return 'rate-limiter';
  if (/circuit/.test(hay)) return 'circuit-breaker';
  if (/websocket|socket|ws\b/.test(hay)) return 'websocket-gateway';
  if (/gateway|bff/.test(hay)) return 'api-gateway';
  if (/redis|cache/.test(hay)) return 'redis-cache';
  if (/vector|embed/.test(hay)) return 'vector-database';
  if (/llm|gpt|model|ai\b/.test(hay)) return 'llm-foundation-model';
  if (/fraud|anomal/.test(hay)) return 'isolation-forest';
  if (/rabbit|sms|alert\s*queue/.test(hay)) return 'rabbitmq-exchange';
  if (/kafka|queue|stream|bus|event/.test(hay)) return 'kafka-topic-partitions';
  if (/s3|blob|object|storage|bucket|media/.test(hay)) return 'object-storage';
  if (/sql|postgres|mysql|mongo|db|database|ledger|store/.test(hay)) return 'relational-database';
  if (/worker|async|job|encod|notif|push|email/.test(hay)) return 'background-worker';
  if (/dash|metric|monitor|log|observ|analytic/.test(hay)) return 'dashboards';
  if (/acid|pay|tx|transaction/.test(hay)) return 'acid-transactions';
  return 'stateless-service';
}

function extractJsonObject(text: string): unknown {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Could not parse JSON from Nemotron response');
  }
}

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

function layoutNodesLayered(nodes: BlueprintNodeSpec[], edges: BlueprintEdgeSpec[]): void {
  const inDeg = new Map<string, number>();
  const adj = new Map<string, string[]>();
  for (const n of nodes) {
    inDeg.set(n.key, 0);
    adj.set(n.key, []);
  }
  for (const e of edges) {
    adj.get(e.from)?.push(e.to);
    inDeg.set(e.to, (inDeg.get(e.to) ?? 0) + 1);
  }

  const level = new Map<string, number>();
  const queue: string[] = [];
  for (const n of nodes) {
    if ((inDeg.get(n.key) ?? 0) === 0) {
      level.set(n.key, 0);
      queue.push(n.key);
    }
  }
  while (queue.length > 0) {
    const u = queue.shift()!;
    const uLvl = level.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      if ((level.get(v) ?? 0) < uLvl + 1) {
        level.set(v, uLvl + 1);
      }
      const nextDeg = (inDeg.get(v) ?? 1) - 1;
      inDeg.set(v, nextDeg);
      if (nextDeg === 0) queue.push(v);
    }
  }

  const cols = new Map<number, BlueprintNodeSpec[]>();
  for (const n of nodes) {
    const col = level.get(n.key) ?? 0;
    const list = cols.get(col) ?? [];
    list.push(n);
    cols.set(col, list);
  }

  const maxRows = Math.max(1, ...Array.from(cols.values()).map((c) => c.length));
  const totalH = maxRows * 175;
  for (const [col, list] of cols.entries()) {
    const stepY = 175;
    const startY = Math.max(60, Math.round((totalH - (list.length - 1) * stepY) / 2));
    list.forEach((n, rowIdx) => {
      n.x = 60 + col * 260;
      n.y = startY + rowIdx * stepY;
    });
  }
}

interface RawLlmNode {
  key?: string;
  slug?: string;
  name?: string;
  role?: string;
  whyNeeded?: string;
  inPort?: string;
  outPort?: string;
  capacityRps?: number;
  replicas?: number;
  baseLatencyMs?: number;
  cacheHitRate?: number;
}

interface RawLlmEdge {
  from?: string;
  to?: string;
  label?: string;
}

interface RawLlmPayload {
  title?: string;
  domain?: string;
  summary?: string;
  whyBuiltThisWay?: string[];
  nodes?: RawLlmNode[];
  edges?: RawLlmEdge[];
  flowName?: string;
  flowSteps?: string[];
  manualTestGuide?: string[];
  subLayers?: RawLlmSubLayer[];
}

function buildFromLlmPayload(
  prompt: string,
  payload: RawLlmPayload,
  modelName: string
): GeneratedArchitecture {
  const rawNodes = Array.isArray(payload.nodes) ? payload.nodes : [];
  if (rawNodes.length < 3) {
    throw new Error('Nemotron returned fewer than 3 nodes');
  }

  const seenKeys = new Set<string>();
  const nodes: BlueprintNodeSpec[] = rawNodes.slice(0, 12).map((rn, idx) => {
    const baseKey = String(rn.key || `n${idx + 1}`).replace(/[^a-zA-Z0-9_]/g, '').slice(0, 18) || `n${idx + 1}`;
    let key = baseKey;
    let suffix = 2;
    while (seenKeys.has(key)) {
      key = `${baseKey}${suffix++}`;
    }
    seenKeys.add(key);

    const name = String(rn.name || `Service ${idx + 1}`).trim().slice(0, 40);
    const slug = pickSafeSlug(rn.slug, name);
    const meta = ALLOWED_SLUGS[slug];

    const inPort = rn.inPort && VALID_PORTS.has(rn.inPort) ? rn.inPort : meta.inPort;
    const outPort = rn.outPort && VALID_PORTS.has(rn.outPort) ? rn.outPort : meta.outPort;

    const capacityRps = Math.max(200, Math.min(25000, Math.round(Number(rn.capacityRps) || 2500)));
    const replicas = Math.max(1, Math.min(8, Math.round(Number(rn.replicas) || 2)));
    const baseLatencyMs = Math.max(1, Math.min(300, Math.round(Number(rn.baseLatencyMs) || 12)));
    const cacheHitRate =
      typeof rn.cacheHitRate === 'number' && rn.cacheHitRate > 0 && rn.cacheHitRate < 1
        ? Number(rn.cacheHitRate.toFixed(2))
        : undefined;

    return {
      key,
      slug,
      name,
      kind: meta.kind,
      category: meta.category,
      role: String(rn.role || `${name} component`).trim().slice(0, 100),
      whyNeeded: String(rn.whyNeeded || `Supports reliability and scalability for ${name}.`).trim().slice(0, 140),
      inPort,
      outPort,
      accent: meta.accent,
      x: 60 + idx * 240,
      y: 200,
      group: meta.group,
      mode: meta.mode,
      sim: {
        capacityRps,
        replicas,
        baseLatencyMs,
        autoScale: meta.kind === 'api' || slug === 'background-worker' || slug === 'load-balancer',
        ...(cacheHitRate ? { cacheHitRate } : {}),
      },
    };
  });

  const nodeMap = new Map(nodes.map((n) => [n.key, n]));
  const adj = new Map<string, string[]>();
  const edgeSeen = new Set<string>();
  const edges: BlueprintEdgeSpec[] = [];

  for (const re of Array.isArray(payload.edges) ? payload.edges : []) {
    const from = String(re.from || '').trim();
    const to = String(re.to || '').trim();
    if (!nodeMap.has(from) || !nodeMap.has(to)) continue;
    const edgeKey = `${from}->${to}`;
    if (edgeSeen.has(edgeKey)) continue;
    if (createsCycle(adj, from, to)) continue;

    edgeSeen.add(edgeKey);
    const list = adj.get(from) ?? [];
    list.push(to);
    adj.set(from, list);

    const src = nodeMap.get(from)!;
    const tgt = nodeMap.get(to)!;
    // Guarantee zero port mismatch errors for beginners opening AI-generated graphs
    if (!arePortsCompatible(src.outPort, tgt.inPort)) {
      src.outPort = 'any';
    }

    edges.push({
      from,
      to,
      label: String(re.label || 'Flow').trim().slice(0, 26),
    });
  }

  // Fallback chain if LLM produced no valid edges
  if (edges.length === 0) {
    for (let i = 0; i < nodes.length - 1; i++) {
      const src = nodes[i];
      const tgt = nodes[i + 1];
      if (!arePortsCompatible(src.outPort, tgt.inPort)) src.outPort = 'any';
      edges.push({ from: src.key, to: tgt.key, label: 'Next' });
    }
  }

  layoutNodesLayered(nodes, edges);

  const id = `nv-${Date.now()}`;
  const title = String(payload.title || cleanPromptTitle(prompt)).trim().slice(0, 52);
  const domain = String(payload.domain || 'AI Architecture').trim().slice(0, 28);
  const summary = String(
    payload.summary || `AI-generated architecture designed specifically for "${prompt}".`
  ).trim();
  const whyBuiltThisWay =
    Array.isArray(payload.whyBuiltThisWay) && payload.whyBuiltThisWay.length > 0
      ? payload.whyBuiltThisWay.map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
      : [
          'Separates edge traffic, business logic, caching, storage, and async jobs cleanly.',
          'Each component can be tested and scaled independently under load.',
        ];
  const flowSteps =
    Array.isArray(payload.flowSteps) && payload.flowSteps.length > 0
      ? payload.flowSteps.map((s) => String(s).trim()).filter(Boolean).slice(0, 7)
      : edges.slice(0, 5).map((e) => `${nodeMap.get(e.from)?.name} sends "${e.label}" to ${nodeMap.get(e.to)?.name}.`);
  const manualTestGuide =
    Array.isArray(payload.manualTestGuide) && payload.manualTestGuide.length > 0
      ? payload.manualTestGuide.map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
      : [
          'Click any node and press "Run Bot Check" on the right panel to test it individually.',
          'Click "Execute workflow" at the bottom-center to simulate 1,000 or 10,000 users.',
          'Open the "Easy Report" tab to view bottlenecks and 1-click scaling fixes.',
        ];

  const arch = materializeBlueprint(
    id,
    title,
    domain,
    prompt,
    summary,
    whyBuiltThisWay,
    nodes,
    edges,
    String(payload.flowName || 'Primary Request Flow').trim().slice(0, 40),
    flowSteps,
    manualTestGuide
  );
  arch.source = 'nvidia';
  arch.modelName = modelName;
  const l1KeyToObjId = new Map<string, string>();
  const prefix = `ai_${id.slice(-5)}_`;
  nodes.forEach((n) => l1KeyToObjId.set(n.key, `${prefix}${n.key}`));
  return attachInternalSubLayers(arch, payload.subLayers ?? [], l1KeyToObjId);
}

export async function checkNvidiaStatus(): Promise<{ configured: boolean; model: string }> {
  try {
    const res = await fetch('/api/nvidia/status');
    if (!res.ok) return { configured: false, model: '' };
    const data = (await res.json()) as { configured?: boolean; model?: string };
    return {
      configured: Boolean(data.configured),
      model: data.model || 'nvidia/nemotron-3.5-lightning-30b-a3b',
    };
  } catch {
    return { configured: false, model: '' };
  }
}

const SYSTEM_PROMPT = `You are a Principal System Design Architect helping a complete beginner.
Design a clean, realistic, ACYCLIC (DAG, NO cycles) system design workflow for the user's request.

STRICT RULES:
1. Reply with ONLY valid raw JSON (no markdown fences, no commentary).
2. Create 6 to 9 nodes and 5 to 10 directed edges forming a DAG (NO loops/cycles!).
3. Every node "slug" MUST be chosen from this exact list:
   cdn-edge-cache, firewall-waf, load-balancer, api-gateway, auth-gateway, rate-limiter, circuit-breaker, websocket-gateway, stateless-service, acid-transactions, background-worker, redis-cache, relational-database, object-storage, kafka-topic-partitions, rabbitmq-exchange, dashboards, vector-database, llm-foundation-model, isolation-forest
4. Use compatible ports from: http, json, event, sql, text, tabular, embedding, any.
5. Only use vector-database, llm-foundation-model, or isolation-forest when the user explicitly asks for AI/RAG/ML/fraud.
6. Write beginner-friendly, crisp explanations in simple English.

JSON SCHEMA:
{
  "title": "Short Architecture Title",
  "domain": "2-3 word domain",
  "summary": "2 clear sentences explaining the system for a beginner.",
  "whyBuiltThisWay": ["reason 1", "reason 2", "reason 3"],
  "nodes": [
    {
      "key": "shortUniqueId",
      "slug": "api-gateway",
      "name": "Readable Node Name",
      "role": "Short 5-8 word role",
      "whyNeeded": "1 beginner-friendly sentence",
      "inPort": "http",
      "outPort": "http",
      "capacityRps": 3000,
      "replicas": 2,
      "baseLatencyMs": 8,
      "cacheHitRate": 0.9
    }
  ],
  "edges": [
    { "from": "keyA", "to": "keyB", "label": "Short Label" }
  ],
  "flowName": "Primary Request Flow",
  "flowSteps": ["Step 1", "Step 2", "Step 3", "Step 4"],
  "manualTestGuide": ["Tip 1 for manual testing", "Tip 2"],
  "subLayers": [
    {
      "parentKey": "keyOfImportantL1Node",
      "title": "Internal Architecture (L2)",
      "description": "What happens inside this L1 component step-by-step",
      "nodes": [
        { "key": "s1", "slug": "stateless-service", "name": "Step 1", "role": "short role", "inPort": "http", "outPort": "json" }
      ],
      "edges": [
        { "from": "s1", "to": "s2", "label": "Next" }
      ]
    }
  ]
}
Include 2 to 3 helpful "subLayers" showing internal architecture of major L1 subsystems (e.g., data ingestion/chunking/embedding, retriever/reranker, payment engine, or booking core).`;

/**
 * Generates a workflow using NVIDIA Nemotron 3.5 Lightning (via local Vite proxy /api/nvidia/chat)
 * and automatically validates ports, removes cycles, and lays out nodes.
 * Falls back cleanly to the instant local generator if NVIDIA is unavailable or fails.
 */
export async function generateArchitectureWithAI(rawPrompt: string): Promise<{
  arch: GeneratedArchitecture;
  fallbackReason?: string;
}> {
  const prompt = rawPrompt.trim();
  if (!prompt) {
    return { arch: generateArchitectureFromPrompt('') };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 35000);
    const res = await fetch('/api/nvidia/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Design a system architecture for: ${prompt}` },
        ],
        temperature: 0.25,
        max_tokens: 3600,
      }),
    });
    window.clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status}${errText ? `: ${errText.slice(0, 120)}` : ''}`);
    }

    const data = (await res.json()) as {
      model?: string;
      choices?: { message?: { content?: string | null } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response content from Nemotron');
    }

    const payload = extractJsonObject(content) as RawLlmPayload;
    const modelName = data.model || 'nvidia/nemotron-3.5-lightning-30b-a3b';
    return { arch: buildFromLlmPayload(prompt, payload, modelName) };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'NVIDIA API unavailable';
    return {
      arch: generateArchitectureFromPrompt(prompt),
      fallbackReason: msg,
    };
  }
}

/**
 * Instant, deterministic AI Architect Head (works offline with zero API key!).
 * Generates a clean, port-error-free DAG workflow + beginner-friendly documentation
 * for ANY user prompt, leaving testing & evaluation 100% manual.
 */
export function generateArchitectureFromPrompt(rawPrompt: string): GeneratedArchitecture {
  const prompt = rawPrompt.trim() || 'Web application with caching and database';
  const matched = BLUEPRINTS.find((bp) => bp.match.test(prompt));
  if (!matched) {
    return attachInternalSubLayers(buildCustomBlueprint(prompt));
  }
  const id = `ai-${Date.now()}`;
  return attachInternalSubLayers(
    materializeBlueprint(
      id,
      matched.title(prompt),
      matched.domain,
      prompt,
      matched.summary(prompt),
      matched.whyBuiltThisWay,
      matched.nodes,
      matched.edges,
      matched.flowName,
      matched.flowSteps,
      matched.manualTestGuide
    )
  );
}
