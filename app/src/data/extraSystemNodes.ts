import type { SvgRegistryEntry } from './svgRegistry';

type ExtraSpec = {
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  subtitle: string;
  inType?: string;
  outType?: string;
  accent?: string;
};

const EXTRA_SYSTEM_SPECS: ExtraSpec[] = [
  // Traffic / Networking / Edge (8)
  { slug: 'anycast-dns', name: 'Anycast DNS (Route 53)', category: 'traffic', categoryLabel: 'Traffic / API', subtitle: 'Geo-routed global DNS resolution with health checks', inType: 'http', outType: 'http', accent: '#2563eb' },
  { slug: 'global-traffic-mgr', name: 'Global Traffic Manager (GTM)', category: 'traffic', categoryLabel: 'Traffic / API', subtitle: 'Multi-region failover & latency-based routing', inType: 'http', outType: 'http', accent: '#2563eb' },
  { slug: 'nat-gateway', name: 'NAT Gateway', category: 'traffic', categoryLabel: 'Traffic / API', subtitle: 'Outbound internet access for private subnet pods', inType: 'http', outType: 'http', accent: '#475569' },
  { slug: 'privatelink-vpn', name: 'PrivateLink / VPN', category: 'security', categoryLabel: 'Security', subtitle: 'Encrypted private network tunnel between VPCs', inType: 'http', outType: 'http', accent: '#4f46e5' },
  { slug: 'websocket-gateway', name: 'WebSocket Gateway', category: 'traffic', categoryLabel: 'Traffic / API', subtitle: 'Persistent full-duplex realtime connections', inType: 'http', outType: 'event', accent: '#e8553d' },
  { slug: 'sse-hub', name: 'SSE Streaming Hub', category: 'traffic', categoryLabel: 'Traffic / API', subtitle: 'Server-sent events push channel for live feeds', inType: 'http', outType: 'event', accent: '#e8553d' },
  { slug: 'webrtc-sfu', name: 'WebRTC SFU Media Server', category: 'traffic', categoryLabel: 'Traffic / API', subtitle: 'Selective forwarding unit for video/audio calls', inType: 'any', outType: 'any', accent: '#2563eb' },
  { slug: 'graphql-federation', name: 'GraphQL Federation Router', category: 'traffic', categoryLabel: 'Traffic / API', subtitle: 'Unified supergraph composing microservice schemas', inType: 'http', outType: 'http', accent: '#e8553d' },

  // Messaging / Streaming / Async (7)
  { slug: 'rabbitmq-exchange', name: 'RabbitMQ Exchange', category: 'messaging', categoryLabel: 'Messaging', subtitle: 'Topic/direct AMQP routing to worker queues', inType: 'any', outType: 'event', accent: '#e8553d' },
  { slug: 'sqs-fifo-queue', name: 'SQS FIFO Queue', category: 'messaging', categoryLabel: 'Messaging', subtitle: 'Exactly-once ordered async message buffering', inType: 'any', outType: 'event', accent: '#e8553d' },
  { slug: 'sns-fanout', name: 'SNS Pub/Sub Fan-Out', category: 'messaging', categoryLabel: 'Messaging', subtitle: 'Broadcast events simultaneously to N subscribers', inType: 'any', outType: 'event', accent: '#e8553d' },
  { slug: 'apache-pulsar', name: 'Apache Pulsar Cluster', category: 'messaging', categoryLabel: 'Messaging', subtitle: 'Multi-tenant geo-replicated event streaming', inType: 'any', outType: 'event', accent: '#e8553d' },
  { slug: 'eventbridge-bus', name: 'EventBridge Router', category: 'messaging', categoryLabel: 'Messaging', subtitle: 'Schema-driven serverless event bus & rules', inType: 'any', outType: 'event', accent: '#e8553d' },
  { slug: 'webhook-dispatcher', name: 'Webhook Dispatcher', category: 'messaging', categoryLabel: 'Messaging', subtitle: 'Signed outbound webhook delivery with backoff', inType: 'any', outType: 'http', accent: '#e8553d' },
  { slug: 'debezium-cdc', name: 'Debezium CDC Stream', category: 'messaging', categoryLabel: 'Messaging', subtitle: 'Captures DB WAL changes into event streams', inType: 'any', outType: 'event', accent: '#e8553d' },

  // Databases / Storage / Search (12)
  { slug: 'pgbouncer-pooler', name: 'PgBouncer Connection Pool', category: 'database', categoryLabel: 'Database', subtitle: 'Multiplexes thousands of app conns to Postgres', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'read-replica-pool', name: 'DB Read Replica Pool', category: 'database', categoryLabel: 'Database', subtitle: 'Horizontally scaled async read-only replicas', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'vitess-shards', name: 'Vitess / Citus Shards', category: 'database', categoryLabel: 'Database', subtitle: 'Horizontal SQL sharding across database nodes', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'cockroachdb-multi', name: 'CockroachDB (Multi-Region)', category: 'database', categoryLabel: 'Database', subtitle: 'Globally distributed Raft-backed ACID SQL', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'mongodb-replica', name: 'MongoDB Replica Set', category: 'database', categoryLabel: 'Database', subtitle: 'Document store with automatic primary failover', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'cassandra-ring', name: 'Cassandra Ring (AP)', category: 'database', categoryLabel: 'Database', subtitle: 'Masterless wide-column high-write store', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'dynamodb-global', name: 'DynamoDB Global Table', category: 'database', categoryLabel: 'Database', subtitle: 'Serverless single-digit ms key-value database', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'clickhouse-olap', name: 'ClickHouse OLAP', category: 'database', categoryLabel: 'Database', subtitle: 'Columnar real-time analytics engine at petabyte scale', inType: 'any', outType: 'any', accent: '#2563eb' },
  { slug: 'timescaledb-ts', name: 'TimescaleDB (Time-Series)', category: 'database', categoryLabel: 'Database', subtitle: 'Hypertables for metrics, IoT, and telemetry', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'neo4j-graph-db', name: 'Neo4j Graph Database', category: 'database', categoryLabel: 'Database', subtitle: 'Connected social graph, fraud, & recommendations', inType: 'any', outType: 'any', accent: '#4f46e5' },
  { slug: 'minio-s3-store', name: 'S3 / MinIO Object Store', category: 'storage', categoryLabel: 'Storage / CDN', subtitle: 'Durable blob storage for media, parquet, & backups', inType: 'any', outType: 'any', accent: '#d97706' },
  { slug: 'glacier-archive', name: 'Cold Archive (Glacier)', category: 'storage', categoryLabel: 'Storage / CDN', subtitle: 'Low-cost long-term compliance & backup vault', inType: 'any', outType: 'any', accent: '#475569' },

  // Compute / Orchestration / Reliability (9)
  { slug: 'k8s-ingress-nginx', name: 'K8s Ingress (NGINX)', category: 'compute', categoryLabel: 'Compute', subtitle: 'Kubernetes HTTP/HTTPS ingress controller', inType: 'http', outType: 'http', accent: '#059669' },
  { slug: 'k8s-hpa-autoscaler', name: 'K8s HPA Autoscaler', category: 'compute', categoryLabel: 'Compute', subtitle: 'Auto-scales pod replicas on CPU/RPS spikes', inType: 'any', outType: 'any', accent: '#059669' },
  { slug: 'istio-service-mesh', name: 'Istio / Envoy Mesh', category: 'compute', categoryLabel: 'Compute', subtitle: 'mTLS, retries, timeouts & traffic splitting', inType: 'http', outType: 'http', accent: '#4f46e5' },
  { slug: 'serverless-lambda', name: 'Serverless Functions', category: 'compute', categoryLabel: 'Compute', subtitle: 'Event-driven auto-scaling compute (Lambda)', inType: 'any', outType: 'any', accent: '#059669' },
  { slug: 'temporal-workflow', name: 'Temporal Orchestrator', category: 'reliability', categoryLabel: 'Reliability', subtitle: 'Durable long-running saga & retry workflows', inType: 'any', outType: 'any', accent: '#e8553d' },
  { slug: 'distributed-cron', name: 'Distributed Scheduler', category: 'compute', categoryLabel: 'Compute', subtitle: 'Cluster-wide cron & delayed job execution', inType: 'any', outType: 'any', accent: '#475569' },
  { slug: 'bloom-filter-gate', name: 'Bloom Filter Gate', category: 'caching', categoryLabel: 'Caching', subtitle: 'Blocks non-existent key lookups before DB hit', inType: 'any', outType: 'any', accent: '#0d9488' },
  { slug: 'snowflake-id-gen', name: 'Snowflake ID Generator', category: 'compute', categoryLabel: 'Compute', subtitle: 'K-sorted unique 64-bit distributed ID service', inType: 'any', outType: 'any', accent: '#059669' },
  { slug: 'etcd-leader-election', name: 'Leader Election (etcd/Raft)', category: 'reliability', categoryLabel: 'Reliability', subtitle: 'Distributed consensus & quorum coordination', inType: 'any', outType: 'any', accent: '#4f46e5' },

  // Observability / Security (6)
  { slug: 'otel-collector', name: 'OpenTelemetry Collector', category: 'observability', categoryLabel: 'Observability', subtitle: 'Unified ingestion for traces, metrics & logs', inType: 'any', outType: 'any', accent: '#059669' },
  { slug: 'jaeger-tracing', name: 'Jaeger Distributed Trace', category: 'observability', categoryLabel: 'Observability', subtitle: 'End-to-end request span & waterfall latency', inType: 'any', outType: 'any', accent: '#059669' },
  { slug: 'grafana-alerting', name: 'Grafana Dashboards & SLO', category: 'observability', categoryLabel: 'Observability', subtitle: 'Error budgets, burn-rate & PagerDuty alerts', inType: 'any', outType: 'any', accent: '#059669' },
  { slug: 'hashicorp-vault', name: 'Secrets Vault (KMS)', category: 'security', categoryLabel: 'Security', subtitle: 'Dynamic secret rotation, encryption & PKI', inType: 'any', outType: 'any', accent: '#4f46e5' },
  { slug: 'oauth2-oidc-idp', name: 'OAuth2 / OIDC Provider', category: 'security', categoryLabel: 'Security', subtitle: 'Identity federation, refresh tokens & MFA', inType: 'http', outType: 'http', accent: '#4f46e5' },
  { slug: 'saml-sso-broker', name: 'SAML SSO Broker', category: 'security', categoryLabel: 'Security', subtitle: 'Enterprise single sign-on identity bridge', inType: 'http', outType: 'http', accent: '#4f46e5' },
];

export const EXTRA_SYSTEM_NODES: SvgRegistryEntry[] = EXTRA_SYSTEM_SPECS.map((s, idx) => ({
  index: 243 + idx,
  slug: s.slug,
  file: `${s.slug}.svg`,
  name: s.name,
  subtitle: s.subtitle,
  group: 'system-design',
  category: s.category,
  categoryLabel: s.categoryLabel,
  mode: 'executable',
  accent: s.accent ?? '#2563eb',
  viewBox: '0 0 240 160',
  handles: { target: [9, 76], source: [231, 76] },
  ports: {
    inputs: [{ id: 'in', dataType: s.inType ?? 'http' }],
    outputs: [{ id: 'out', dataType: s.outType ?? 'http' }],
  },
}));
