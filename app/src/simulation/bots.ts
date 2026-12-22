import type { ModelObject, NodeSimConfig } from '../types';
import {
  DEFAULT_REQUEST_PROFILE,
  PAYLOAD_SIZES,
  TRAFFIC_PATTERNS,
  getDefaultSimConfig,
  type SimRequestProfile,
  type SimulationResult,
} from './engine';

export type BotArchetypeId =
  | 'api-gateway'
  | 'load-balancer'
  | 'rate-limiter'
  | 'auth-gateway'
  | 'stateless-service'
  | 'background-worker'
  | 'serverless-function'
  | 'redis-cache'
  | 'cdn-edge-cache'
  | 'relational-database'
  | 'read-replica'
  | 'sharding-partitioning'
  | 'kafka-topic-partitions'
  | 'dead-letter-queue'
  | 'circuit-breaker'
  | 'retry-backoff'
  | 'modifier'
  | 'skipped';

export interface BotMeta {
  id: BotArchetypeId;
  label: string;
  tier: 'evaluable' | 'modifier' | 'skipped';
  roleNote: string;
  defaultTargetLoadPct: number;
}

export interface BotCheckLine {
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface SingleBotReport {
  bot: BotMeta;
  users: number;
  incomingRps: number;
  effectiveCapacityRps: number;
  utilizationPct: number;
  estLatencyMs: number;
  droppedRps: number;
  errorRatePct: number;
  status: 'healthy' | 'warning' | 'overloaded' | 'skipped';
  suggestedState: 'active' | 'error';
  plainSummary: string;
  checks: BotCheckLine[];
  recommendation: string;
  suggestedPatch?: Partial<NodeSimConfig>;
  trace: string[];
}

export interface PlainWorkflowReport {
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  score: number;
  statusLabel: string;
  statusTone: 'good' | 'warn' | 'bad';
  headline: string;
  whatHappened: string[];
  evaluatedCount: number;
  modifierCount: number;
  skippedCount: number;
  skippedNames: string[];
  topBottlenecks: {
    objectId: string;
    name: string;
    botLabel: string;
    loadPct: number;
    reason: string;
    fixText: string;
    fixPatch?: Partial<NodeSimConfig>;
  }[];
  nextSteps: string[];
}

const MODIFIER_REGEX =
  /(waf|firewall|tls|ssl|vpc|subnet|iam|private.?public|logs?|metrics?|trace|span|otel|opentelemetry|alert|dashboard|grafana|prometheus|jaeger|loki|object.?stor|file.?stor|s3|blob|minio|glacier|data.?lake|data.?warehouse|terraform|helm|vault|cron|scheduler|bloom|snowflake)/;

export function resolveNodeBot(obj: ModelObject): BotMeta {
  const key = `${obj.svgSlug ?? ''} ${obj.name} ${obj.registryCategory ?? ''}`.toLowerCase();

  // 1. Explicitly skip AI/ML & design-only nodes (zero evaluation load!)
  if (obj.registryGroup === 'ai-ml' || obj.nodeMode === 'design_only') {
    return {
      id: 'skipped',
      label: 'Design-Only (Skipped)',
      tier: 'skipped',
      roleNote: 'AI/ML or spec-only node — excluded from deterministic load evaluation.',
      defaultTargetLoadPct: 0,
    };
  }

  // 2. Skip DSA static reference nodes
  if (obj.registryGroup === 'dsa') {
    return {
      id: 'skipped',
      label: 'DSA Reference (Skipped)',
      tier: 'skipped',
      roleNote: 'Algorithm/data-structure reference — shown for design clarity only.',
      defaultTargetLoadPct: 0,
    };
  }

  // 3. Map to 16 core deterministic evaluators
  if (/(rate.?limit|token.?bucket|leaky.?bucket|throttl|quota)/.test(key)) {
    return { id: 'rate-limiter', label: 'Rate Limiter Bot', tier: 'evaluable', roleNote: 'Checks burst cap, 429 throttling & spike protection.', defaultTargetLoadPct: 75 };
  }
  if (/(circuit.?break|bulkhead|backpressure)/.test(key)) {
    return { id: 'circuit-breaker', label: 'Circuit Breaker Bot', tier: 'evaluable', roleNote: 'Evaluates fast-fail tripping & cascading outage isolation.', defaultTargetLoadPct: 80 };
  }
  if (/(retry|backoff|timeout|failover|health.?check)/.test(key)) {
    return { id: 'retry-backoff', label: 'Retry / Resilience Bot', tier: 'evaluable', roleNote: 'Simulates retry storms, jitter & recovery headroom.', defaultTargetLoadPct: 75 };
  }
  if (/(load.?balanc|reverse.?proxy|ingress|nginx|haproxy|envoy|global.?traffic|anycast)/.test(key)) {
    return { id: 'load-balancer', label: 'Load Balancer Bot', tier: 'evaluable', roleNote: 'Distributes traffic across replicas & checks saturation.', defaultTargetLoadPct: 75 };
  }
  if (/(auth|jwt|oauth|oidc|saml|sso|identity|kyc)/.test(key)) {
    return { id: 'auth-gateway', label: 'Auth Gateway Bot', tier: 'evaluable', roleNote: 'Checks token verification latency & auth throughput.', defaultTargetLoadPct: 70 };
  }
  if (/(api.?gateway|gateway|rest|grpc|graphql|websocket|sse|endpoint)/.test(key)) {
    return { id: 'api-gateway', label: 'API Gateway Bot', tier: 'evaluable', roleNote: 'Evaluates edge request routing, ingress load & latency.', defaultTargetLoadPct: 75 };
  }
  if (/(cdn|edge.?cache|edge.?compute|cloudflare)/.test(key)) {
    return { id: 'cdn-edge-cache', label: 'CDN Edge Bot', tier: 'evaluable', roleNote: 'Simulates edge cache offload & origin traffic reduction.', defaultTargetLoadPct: 85 };
  }
  if (/(redis|memcach|cache|eviction|ttl|lru|lfu|write.?through|write.?back)/.test(key)) {
    return { id: 'redis-cache', label: 'Cache Bot', tier: 'evaluable', roleNote: 'Evaluates hit ratio, miss amplification & memory pressure.', defaultTargetLoadPct: 80 };
  }
  if (/(read.?replica|replica)/.test(key)) {
    return { id: 'read-replica', label: 'Read Replica Bot', tier: 'evaluable', roleNote: 'Checks read offload & replication lag risk under load.', defaultTargetLoadPct: 75 };
  }
  if (/(shard|partition|vitess|consistent.?hash)/.test(key)) {
    return { id: 'sharding-partitioning', label: 'Shard Bot', tier: 'evaluable', roleNote: 'Checks horizontal partition spread & hot-shard skew.', defaultTargetLoadPct: 75 };
  }
  if (/(postgres|mysql|mongo|sql|db|database|dynamo|cassandra|cockroach|scylla|acid|connection.?pool|pgbouncer|index|clickhouse|elastic|search|neo4j|timescale)/.test(key)) {
    return { id: 'relational-database', label: 'Database Bot', tier: 'evaluable', roleNote: 'Tests connection saturation, read/write RPS & latency.', defaultTargetLoadPct: 70 };
  }
  if (/(dead.?letter|dlq)/.test(key)) {
    return { id: 'dead-letter-queue', label: 'DLQ Bot', tier: 'evaluable', roleNote: 'Checks poison-message quarantine & replay headroom.', defaultTargetLoadPct: 70 };
  }
  if (/(kafka|rabbit|sqs|sns|pulsar|event.?bus|eventbridge|queue|producer|consumer|debezium|cdc|flink|outbox|stream|webhook)/.test(key)) {
    return { id: 'kafka-topic-partitions', label: 'Queue / Stream Bot', tier: 'evaluable', roleNote: 'Evaluates enqueue rate, backlog lag & drain speed.', defaultTargetLoadPct: 75 };
  }
  if (/(serverless|lambda)/.test(key)) {
    return { id: 'serverless-function', label: 'Serverless Bot', tier: 'evaluable', roleNote: 'Checks concurrency burst scaling & cold-start latency.', defaultTargetLoadPct: 80 };
  }
  if (/(worker|background|batch|temporal|saga|encoding|fulfillment)/.test(key)) {
    return { id: 'background-worker', label: 'Worker Bot', tier: 'evaluable', roleNote: 'Tests async job drain speed & queue lag buildup.', defaultTargetLoadPct: 75 };
  }

  // 4. Passive security/observability/storage flags
  if (MODIFIER_REGEX.test(key)) {
    return {
      id: 'modifier',
      label: 'Passive Modifier',
      tier: 'modifier',
      roleNote: 'Acts as a security, observability, or storage checklist flag (no extra bot load).',
      defaultTargetLoadPct: 0,
    };
  }

  // 5. Fallback for any other executable compute/service node
  return {
    id: 'stateless-service',
    label: 'Compute Service Bot',
    tier: 'evaluable',
    roleNote: 'Evaluates pod capacity, auto-scaling headroom & p95 latency.',
    defaultTargetLoadPct: 75,
  };
}

/**
 * Deterministic single-tool evaluation function (zero AI, repeatable math).
 * Lets the user manually test any individual tool from the right inspector tab.
 */
export function evaluateSingleNodeBot(
  obj: ModelObject,
  users: number,
  profile: SimRequestProfile = DEFAULT_REQUEST_PROFILE
): SingleBotReport {
  const bot = resolveNodeBot(obj);
  const safeUsers = Math.max(10, Math.round(users || 1000));

  if (bot.tier === 'skipped' || bot.tier === 'modifier') {
    return {
      bot,
      users: safeUsers,
      incomingRps: 0,
      effectiveCapacityRps: 0,
      utilizationPct: 0,
      estLatencyMs: 0,
      droppedRps: 0,
      errorRatePct: 0,
      status: 'skipped',
      suggestedState: 'active',
      plainSummary:
        bot.tier === 'skipped'
          ? `${obj.name} is a design-only reference node, so the bot skips it during load evaluation to keep testing fast.`
          : `${obj.name} acts as a passive safeguard/observability modifier rather than a traffic bottleneck.`,
      checks: [
        {
          label: 'Evaluation Scope',
          status: 'pass',
          detail: bot.tier === 'skipped' ? 'Safely excluded (AI/ML or DSA reference)' : 'Tracked in workflow checklist / audit',
        },
      ],
      recommendation:
        bot.tier === 'skipped'
          ? 'No action needed — focus load testing on core System Design nodes.'
          : 'Keep this connected so the workflow audit counts it as enabled.',
      trace: [
        `[${bot.label}] inspected "${obj.name}"`,
        `tier=${bot.tier} -> skipped heavy load simulation`,
      ],
    };
  }

  const cfg = { ...getDefaultSimConfig(obj), ...(obj.simConfig ?? {}) };
  const pattern =
    TRAFFIC_PATTERNS.find((p) => p.id === profile.pattern) ?? TRAFFIC_PATTERNS[0];
  const payload =
    PAYLOAD_SIZES.find((p) => p.id === profile.payloadSize) ?? PAYLOAD_SIZES[0];

  // Realistic active RPS multiplier based on role
  const roleLoadFactor =
    bot.id === 'cdn-edge-cache'
      ? 1.15
      : bot.id === 'redis-cache'
      ? 0.9
      : bot.id === 'relational-database'
      ? Math.max(0.25, 1 - (profile.readRatio / 100) * 0.45) // caches absorb some reads
      : bot.id === 'read-replica'
      ? Math.max(0.2, (profile.readRatio / 100) * 0.65)
      : bot.id === 'background-worker' || bot.id === 'dead-letter-queue'
      ? 0.35
      : 1.0;

  const incomingRps = Math.max(
    1,
    Math.round(safeUsers * pattern.peakFactor * roleLoadFactor)
  );

  const scaleMultiplier = cfg.autoScale ? 3.2 : 1.0;
  const effectiveCapacityRps = Math.max(
    10,
    Math.round(cfg.capacityRps * cfg.replicas * scaleMultiplier * payload.capFactor)
  );

  const utilizationPct = Math.round((incomingRps / effectiveCapacityRps) * 100);
  const droppedRps = Math.max(0, incomingRps - effectiveCapacityRps);
  const injectedErrPct = Math.round((cfg.failureRate ?? 0) * 100);
  const overloadErrPct =
    droppedRps > 0 ? Math.min(99, Math.round((droppedRps / incomingRps) * 100)) : 0;
  const errorRatePct = Math.min(100, Math.max(injectedErrPct, overloadErrPct));

  // Queueing-style deterministic latency growth curve
  const baseMs = Math.max(1, cfg.baseLatencyMs * payload.latencyFactor);
  const loadRatio = Math.min(2.5, incomingRps / effectiveCapacityRps);
  const queueingPenalty =
    loadRatio < 0.7 ? 1 : loadRatio < 0.95 ? 1 + (loadRatio - 0.7) * 4.5 : 2.1 + (loadRatio - 0.95) * 8;
  const estLatencyMs = Math.round(baseMs * queueingPenalty);

  const status: SingleBotReport['status'] =
    errorRatePct > 15 || utilizationPct > 100
      ? 'overloaded'
      : errorRatePct > 2 || utilizationPct >= bot.defaultTargetLoadPct
      ? 'warning'
      : 'healthy';

  const checks: BotCheckLine[] = [
    {
      label: 'Capacity Headroom',
      status: utilizationPct > 100 ? 'fail' : utilizationPct >= bot.defaultTargetLoadPct ? 'warn' : 'pass',
      detail: `${incomingRps.toLocaleString()} incoming vs ${effectiveCapacityRps.toLocaleString()} max RPS (${utilizationPct}%)`,
    },
    {
      label: 'Response Speed',
      status: estLatencyMs > 250 ? 'fail' : estLatencyMs > 80 ? 'warn' : 'pass',
      detail: `${estLatencyMs} ms estimated latency (${payload.label})`,
    },
    {
      label: 'Dropped Requests',
      status: errorRatePct > 10 ? 'fail' : errorRatePct > 1 ? 'warn' : 'pass',
      detail: droppedRps > 0 ? `${droppedRps.toLocaleString()} RPS dropped (${errorRatePct}% err)` : `0 dropped (${errorRatePct}% err)`,
    },
  ];

  // Add one archetype-specific deterministic check
  if (bot.id === 'redis-cache' || bot.id === 'cdn-edge-cache') {
    const hitPct = Math.round((cfg.cacheHitRate ?? 0.8) * 100);
    checks.push({
      label: 'Cache Hit Ratio',
      status: hitPct < 60 ? 'fail' : hitPct < 80 ? 'warn' : 'pass',
      detail: `${hitPct}% served from cache (${100 - hitPct}% goes downstream)`,
    });
  } else if (bot.id === 'relational-database') {
    checks.push({
      label: 'Scaling Safety',
      status: cfg.replicas >= 2 || cfg.autoScale ? 'pass' : 'warn',
      detail: cfg.replicas >= 2 ? `${cfg.replicas} replicas configured` : 'Single DB instance (add replica for safety)',
    });
  } else {
    checks.push({
      label: 'Auto-Scale Policy',
      status: cfg.autoScale ? 'pass' : 'warn',
      detail: cfg.autoScale ? 'Enabled (3.2x burst headroom)' : 'Disabled (fixed capacity)',
    });
  }

  let plainSummary = '';
  let recommendation = '';
  let suggestedPatch: Partial<NodeSimConfig> | undefined;

  if (status === 'healthy') {
    plainSummary = `${obj.name} handles ${safeUsers.toLocaleString()} users comfortably at ${utilizationPct}% load (~${estLatencyMs}ms).`;
    recommendation = 'Looks good! Try raising users (e.g. 10x) to find its breaking point.';
  } else if (status === 'warning') {
    plainSummary = `${obj.name} is getting busy at ${utilizationPct}% load for ${safeUsers.toLocaleString()} users (~${estLatencyMs}ms).`;
    recommendation = cfg.autoScale
      ? `Increase replicas from ${cfg.replicas} to ${Math.min(64, cfg.replicas + 2)} for safer headroom.`
      : 'Turn on Auto-Scale or add replicas before traffic spikes hit.';
    suggestedPatch = cfg.autoScale
      ? { replicas: Math.min(64, cfg.replicas + 2) }
      : { autoScale: true, replicas: Math.min(64, Math.max(2, cfg.replicas + 1)) };
  } else {
    plainSummary = `${obj.name} is overloaded for ${safeUsers.toLocaleString()} users! About ${droppedRps.toLocaleString()} RPS (${errorRatePct}%) are failing or timing out.`;
    const neededReplicas = Math.min(
      64,
      Math.max(cfg.replicas + 2, Math.ceil(incomingRps / (cfg.capacityRps * payload.capFactor * 0.7)))
    );
    recommendation =
      bot.id === 'redis-cache' || bot.id === 'cdn-edge-cache'
        ? `Boost capacity/replicas (${neededReplicas}) and keep cache hit rate above 85%.`
        : `Scale replicas up to ${neededReplicas} and enable Auto-Scale to handle this load cleanly.`;
    suggestedPatch = {
      replicas: neededReplicas,
      autoScale: true,
      ...(bot.id === 'redis-cache' || bot.id === 'cdn-edge-cache' ? { cacheHitRate: 0.9 } : {}),
    };
  }

  return {
    bot,
    users: safeUsers,
    incomingRps,
    effectiveCapacityRps,
    utilizationPct,
    estLatencyMs,
    droppedRps,
    errorRatePct,
    status,
    suggestedState: status === 'overloaded' ? 'error' : 'active',
    plainSummary,
    checks,
    recommendation,
    suggestedPatch,
    trace: [
      `[${bot.label}] input=${safeUsers.toLocaleString()} users · pattern=${pattern.label} (${pattern.peakFactor}x)`,
      `incoming=${incomingRps.toLocaleString()} RPS · max_cap=${effectiveCapacityRps.toLocaleString()} RPS (${utilizationPct}%)`,
      `latency=${estLatencyMs}ms · dropped=${droppedRps.toLocaleString()} RPS · status=${status.toUpperCase()}`,
    ],
  };
}

/**
 * Turns a full SimulationResult into a simple, beginner-friendly final report
 * showing bot coverage, plain-English verdict, bottlenecks & next steps.
 */
export function buildPlainWorkflowReport(
  result: SimulationResult,
  allObjects: ModelObject[],
  totalUsers: number
): PlainWorkflowReport {
  const placedObjects = Object.keys(result.nodeResults)
    .map((id) => allObjects.find((o) => o.id === id))
    .filter((o): o is ModelObject => Boolean(o));

  let evaluatedCount = 0;
  let modifierCount = 0;
  let skippedCount = 0;
  const skippedNames: string[] = [];

  for (const obj of placedObjects) {
    const bot = resolveNodeBot(obj);
    if (bot.tier === 'evaluable') evaluatedCount++;
    else if (bot.tier === 'modifier') modifierCount++;
    else {
      skippedCount++;
      skippedNames.push(obj.name);
    }
  }

  // Compute simple 0..100 health score
  const errPenalty = Math.min(55, Math.round(result.errorRatePct * 1.4));
  const latPenalty =
    result.p95LatencyMs > 500
      ? 25
      : result.p95LatencyMs > 200
      ? 15
      : result.p95LatencyMs > 80
      ? 6
      : 0;
  const critPenalty = Math.min(20, result.crashedCount * 6);
  const score = Math.max(5, Math.min(100, 100 - errPenalty - latPenalty - critPenalty));

  const grade: PlainWorkflowReport['grade'] =
    score >= 90 ? 'A' : score >= 78 ? 'B' : score >= 62 ? 'C' : score >= 45 ? 'D' : 'F';

  const statusTone: PlainWorkflowReport['statusTone'] =
    score >= 78 ? 'good' : score >= 55 ? 'warn' : 'bad';

  const statusLabel =
    statusTone === 'good'
      ? 'Healthy & Ready'
      : statusTone === 'warn'
      ? 'Needs Tuning'
      : 'Overloaded — Action Needed';

  const userStr = totalUsers.toLocaleString();
  const headline =
    statusTone === 'good'
      ? `Your workflow handles ${userStr} users smoothly with ${result.p95LatencyMs}ms p95 speed.`
      : statusTone === 'warn'
      ? `Your workflow serves ${userStr} users, but ${result.warningCount + result.crashedCount} component(s) are getting tight.`
      : `At ${userStr} users, ${result.errorRatePct.toFixed(1)}% of requests failed — fix the top bottleneck(s) below.`;

  const whatHappened: string[] = [
    `Peak traffic reached ${result.peakRps.toLocaleString()} requests/sec across ${evaluatedCount} active bot-evaluated node(s).`,
    result.errorRatePct <= 0.5
      ? 'Almost every request succeeded with zero major drops.'
      : `About ${result.errorRatePct.toFixed(1)}% of requests failed (${result.droppedRps.toLocaleString()} RPS dropped under peak load).`,
    `Typical user wait time (p95 latency) was ${result.p95LatencyMs} ms (estimated cost ~$${result.monthlyCostUsd.toLocaleString()}/mo).`,
  ];
  if (skippedCount > 0) {
    whatHappened.push(
      `Skipped ${skippedCount} design-only node(s) (${skippedNames.slice(0, 3).join(', ')}${skippedNames.length > 3 ? '…' : ''}) so evaluation stayed fast.`
    );
  }

  // Top bottlenecks sorted by utilization
  const topBottlenecks = Object.values(result.nodeResults)
    .filter((nr) => {
      const obj = allObjects.find((o) => o.id === nr.objectId);
      if (!obj) return false;
      const bot = resolveNodeBot(obj);
      return bot.tier === 'evaluable' && nr.utilizationPct >= 70;
    })
    .sort((a, b) => b.utilizationPct - a.utilizationPct)
    .slice(0, 4)
    .map((nr) => {
      const obj = allObjects.find((o) => o.id === nr.objectId)!;
      const bot = resolveNodeBot(obj);
      const cfg = { ...getDefaultSimConfig(obj), ...(obj.simConfig ?? {}) };
      const neededReplicas = Math.min(
        64,
        Math.max(cfg.replicas + 1, Math.ceil((nr.utilizationPct / 65) * cfg.replicas))
      );
      return {
        objectId: nr.objectId,
        name: nr.name,
        botLabel: bot.label,
        loadPct: Math.round(nr.utilizationPct),
        reason:
          nr.utilizationPct > 100
            ? `Running at ${Math.round(nr.utilizationPct)}% load — dropping requests at peak.`
            : `Running warm at ${Math.round(nr.utilizationPct)}% load — close to bottleneck limit.`,
        fixText: cfg.autoScale
          ? `Scale replicas to ${neededReplicas}`
          : `Enable Auto-Scale & set ${neededReplicas} replicas`,
        fixPatch: {
          autoScale: true,
          replicas: neededReplicas,
        },
      };
    });

  const nonGoodFindings = result.findings.filter((f) => f.severity !== 'good');
  const nextSteps: string[] = [];
  if (topBottlenecks.length > 0) {
    nextSteps.push(
      `Click "Fix" on "${topBottlenecks[0].name}" above and re-run the test to confirm errors drop.`
    );
  }
  if (nonGoodFindings.length > 0) {
    nextSteps.push(
      `Review ${nonGoodFindings.length} reliability suggestion(s) in the Audit tab (e.g. "${nonGoodFindings[0].title}").`
    );
  }
  if (statusTone === 'good') {
    nextSteps.push(
      `Try a tougher load (e.g. ${(totalUsers * 5).toLocaleString()} users or Spike Burst) to discover your breaking point.`
    );
  } else {
    nextSteps.push('Re-run the simulation after applying fixes until the grade reaches A or B.');
  }

  return {
    grade,
    score,
    statusLabel,
    statusTone,
    headline,
    whatHappened,
    evaluatedCount,
    modifierCount,
    skippedCount,
    skippedNames,
    topBottlenecks,
    nextSteps,
  };
}
