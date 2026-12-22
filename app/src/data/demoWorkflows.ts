import type { SystemIconKey } from '../components/AnimatedSystemIcons';
import type { Diagram, ModelConnection, ModelObject, NodeSimConfig, ObjectKind } from '../types';

export interface DemoWorkflowDoc {
  disclaimer: string;
  summary: string;
  actors: string[];
  requirements: string[];
  responsibilities: { component: string; responsibility: string }[];
  workflowSteps: string[];
  entities: string[];
  statePath: string;
  reliability: string[];
  sources: { label: string; url: string }[];
}

export interface DemoWorkflow {
  id: string;
  shortLabel: string;
  title: string;
  tagline: string;
  highlight: string;
  iconKey: SystemIconKey;
  accentBg: string;
  accentBorder: string;
  accentColor: string;
  objects: ModelObject[];
  connections: ModelConnection[];
  diagram: Diagram;
  doc: DemoWorkflowDoc;
}

function mkNode(
  id: string,
  slug: string,
  name: string,
  kind: ObjectKind,
  category: string,
  description: string,
  inPort: string,
  outPort: string,
  simConfig: NodeSimConfig,
  accentColor = '#7a8a00'
): ModelObject {
  return {
    id,
    name,
    kind,
    level: 1,
    description,
    status: 'live',
    tags: ['demo', category.toLowerCase().replace(/\s+/g, '-')],
    technology: [category],
    links: [],
    updatedAt: 'Demo Blueprint',
    svgSlug: slug,
    runtimeState: 'active',
    nodeMode: 'executable',
    inPortType: inPort,
    outPortType: outPort,
    registryCategory: category,
    registryGroup: 'system-design',
    accentColor,
    simConfig,
  };
}

function mkEdge(id: string, sourceId: string, targetId: string, label: string, description = ''): ModelConnection {
  return {
    id,
    sourceId,
    targetId,
    label,
    description: description || label,
    technology: [],
    direction: 'one-way',
    status: 'live',
    tags: [],
  };
}

const NODE_W = 152;
const NODE_H = 128;

// 1. E-commerce Marketplace
const ecomObjects: ModelObject[] = [
  mkNode('ec-gw', 'api-gateway', 'API Gateway / BFF', 'api', 'Traffic / API', 'Single ingress for Buyer, Seller & Ops consoles with routing and TLS.', 'http', 'http', { capacityRps: 2500, replicas: 3, baseLatencyMs: 8, autoScale: true }, '#7a8a00'),
  mkNode('ec-iam', 'auth-gateway', 'Identity & Risk', 'system', 'Security', 'Auth, seller/buyer RBAC, promotion abuse checks & device signals.', 'http', 'http', { capacityRps: 3000, replicas: 2, baseLatencyMs: 12, autoScale: true }, '#4f46e5'),
  mkNode('ec-cat', 'stateless-service', 'Catalog & Search', 'api', 'Compute', 'Product identity, variants, seller listings, media and search queries.', 'http', 'json', { capacityRps: 2000, replicas: 3, baseLatencyMs: 18, autoScale: true }, '#0d9488'),
  mkNode('ec-cart', 'redis-cache', 'Cart & Pricing Cache', 'database', 'Caching', 'Cart persistence, active promos, tax estimate & cached stock reads.', 'http', 'json', { capacityRps: 5000, replicas: 2, baseLatencyMs: 3, cacheHitRate: 0.85 }, '#0d9488'),
  mkNode('ec-check', 'acid-transactions', 'Checkout & Order Svc', 'api', 'Compute', 'Revalidates cart, creates idempotent orders & manages lifecycle state.', 'http', 'json', { capacityRps: 1200, replicas: 3, baseLatencyMs: 25, autoScale: true }, '#7a8a00'),
  mkNode('ec-cdb', 'relational-database', 'Catalog & Order DB', 'database', 'Database', 'Transactional authority for products, orders, prices & outbox table.', 'sql', 'sql', { capacityRps: 1500, replicas: 2, baseLatencyMs: 14 }, '#d97706'),
  mkNode('ec-inv', 'distributed-lock', 'Inventory Reservation', 'system', 'Reliability', 'Atomic conditional stock hold with expiry to prevent overselling.', 'sql', 'sql', { capacityRps: 1800, replicas: 2, baseLatencyMs: 9 }, '#4f46e5'),
  mkNode('ec-pay', 'circuit-breaker', 'Payment Adapter', 'api', 'Reliability', 'Idempotent PSP calls, signed webhook verification & timeout guards.', 'http', 'json', { capacityRps: 900, replicas: 2, baseLatencyMs: 65 }, '#e11d48'),
  mkNode('ec-bus', 'kafka-topic-partitions', 'Event Bus (Outbox)', 'event', 'Messaging', 'Durable CDC/outbox stream decoupling checkout from fulfillment.', 'event', 'event', { capacityRps: 4000, replicas: 3, baseLatencyMs: 6 }, '#7a8a00'),
  mkNode('ec-ful', 'background-worker', 'Fulfillment & Carriers', 'system', 'Compute', 'Splits order lines by seller/warehouse, books shipping & tracks delivery.', 'event', 'json', { capacityRps: 800, replicas: 2, baseLatencyMs: 30, autoScale: true }, '#059669'),
  mkNode('ec-notif', 'rabbitmq-exchange', 'Email / SMS / Push', 'event', 'Messaging', 'Async order confirmation, tracking alerts & refund notifications.', 'event', 'event', { capacityRps: 2200, replicas: 2, baseLatencyMs: 15 }, '#d97706'),
];

const ecomEdges: ModelConnection[] = [
  mkEdge('ec-e1', 'ec-gw', 'ec-iam', 'Verify JWT'),
  mkEdge('ec-e2', 'ec-gw', 'ec-cat', 'Browse / Search'),
  mkEdge('ec-e3', 'ec-gw', 'ec-cart', 'Cart / Promos'),
  mkEdge('ec-e4', 'ec-gw', 'ec-check', 'Checkout'),
  mkEdge('ec-e5', 'ec-cat', 'ec-cart', 'Index / Cache'),
  mkEdge('ec-e6', 'ec-check', 'ec-inv', 'Reserve SKU'),
  mkEdge('ec-e7', 'ec-check', 'ec-pay', 'Authorize Pay'),
  mkEdge('ec-e8', 'ec-check', 'ec-cdb', 'Save Order + Outbox'),
  mkEdge('ec-e9', 'ec-inv', 'ec-cdb', 'Atomic Decr'),
  mkEdge('ec-e10', 'ec-cdb', 'ec-bus', 'Outbox CDC'),
  mkEdge('ec-e11', 'ec-bus', 'ec-ful', 'Start Fulfillment'),
  mkEdge('ec-e12', 'ec-bus', 'ec-notif', 'Order Alerts'),
];

// 2. Food Delivery Platform (Zomato/Swiggy style)
const foodObjects: ModelObject[] = [
  mkNode('fd-gw', 'api-gateway', 'API Gateway / BFF', 'api', 'Traffic / API', 'Ingress for Customer, Restaurant POS, Courier & Support apps.', 'http', 'http', { capacityRps: 2800, replicas: 3, baseLatencyMs: 9, autoScale: true }, '#7a8a00'),
  mkNode('fd-disc', 'search-engine', 'Restaurant Discovery', 'api', 'Compute', 'Geo-aware nearby open restaurants, cuisine ranking & delivery polygons.', 'http', 'json', { capacityRps: 3000, replicas: 3, baseLatencyMs: 16, autoScale: true }, '#0d9488'),
  mkNode('fd-geo', 'redis-cache', 'Geo / ETA / Location', 'database', 'Caching', 'Latest courier GPS samples, active availability leases & ETA cache.', 'http', 'json', { capacityRps: 6000, replicas: 3, baseLatencyMs: 3, cacheHitRate: 0.88 }, '#0d9488'),
  mkNode('fd-order', 'stateless-service', 'Order State Machine', 'api', 'Compute', 'Canonical lifecycle across payment, merchant prep & courier delivery.', 'http', 'json', { capacityRps: 1400, replicas: 3, baseLatencyMs: 22, autoScale: true }, '#7a8a00'),
  mkNode('fd-pay', 'circuit-breaker', 'Payment Service', 'api', 'Reliability', 'Authorization, capture, retries & policy-driven refunds.', 'http', 'json', { capacityRps: 1000, replicas: 2, baseLatencyMs: 60 }, '#e11d48'),
  mkNode('fd-merch', 'rabbitmq-exchange', 'Merchant / POS Sync', 'event', 'Messaging', 'Sends orders to restaurant POS/app and tracks prep-ready estimates.', 'event', 'event', { capacityRps: 1800, replicas: 2, baseLatencyMs: 18 }, '#d97706'),
  mkNode('fd-disp', 'distributed-lock', 'Dispatch Coordinator', 'system', 'Reliability', 'Selects couriers, handles offer timeouts & prevents double-assignment.', 'event', 'json', { capacityRps: 1600, replicas: 2, baseLatencyMs: 24 }, '#4f46e5'),
  mkNode('fd-db', 'relational-database', 'Orders & Settlement DB', 'database', 'Database', 'Transactional store for orders, dispatch offers, payouts & audits.', 'sql', 'sql', { capacityRps: 1600, replicas: 2, baseLatencyMs: 14 }, '#d97706'),
  mkNode('fd-bus', 'kafka-topic-partitions', 'Outbox Event Stream', 'event', 'Messaging', 'Feeds real-time ETA projection, notifications & settlements.', 'event', 'event', { capacityRps: 4500, replicas: 3, baseLatencyMs: 5 }, '#7a8a00'),
  mkNode('fd-notif', 'event-bus', 'Push / SMS Alerts', 'event', 'Messaging', 'Customer tracking timelines, prep ready & courier dropoff updates.', 'event', 'event', { capacityRps: 2500, replicas: 2, baseLatencyMs: 12 }, '#059669'),
  mkNode('fd-obs', 'monitoring', 'SLA & Ops Analytics', 'uiview', 'Observability', 'Tracks accept latency, prep variance, reassignment & refund rates.', 'event', 'json', { capacityRps: 2000, replicas: 1, baseLatencyMs: 10 }, '#059669'),
];

const foodEdges: ModelConnection[] = [
  mkEdge('fd-e1', 'fd-gw', 'fd-disc', 'Search Nearby'),
  mkEdge('fd-e2', 'fd-disc', 'fd-geo', 'Geo Filter'),
  mkEdge('fd-e3', 'fd-gw', 'fd-order', 'Place Order'),
  mkEdge('fd-e4', 'fd-order', 'fd-pay', 'Auth Payment'),
  mkEdge('fd-e5', 'fd-order', 'fd-merch', 'Send to POS'),
  mkEdge('fd-e6', 'fd-order', 'fd-disp', 'Start Match'),
  mkEdge('fd-e7', 'fd-geo', 'fd-disp', 'Fresh Couriers'),
  mkEdge('fd-e8', 'fd-order', 'fd-db', 'Persist State'),
  mkEdge('fd-e9', 'fd-disp', 'fd-db', 'CAS Assign'),
  mkEdge('fd-e10', 'fd-db', 'fd-bus', 'Outbox CDC'),
  mkEdge('fd-e11', 'fd-bus', 'fd-notif', 'Live Updates'),
  mkEdge('fd-e12', 'fd-bus', 'fd-obs', 'SLA Metrics'),
];

// 3. Ride Booking Platform (Rapido style)
const rideObjects: ModelObject[] = [
  mkNode('rd-gw', 'api-gateway', 'API Gateway / BFF', 'api', 'Traffic / API', 'Ingress for Passenger, Captain & Safety Console apps.', 'http', 'http', { capacityRps: 3000, replicas: 3, baseLatencyMs: 8, autoScale: true }, '#7a8a00'),
  mkNode('rd-kyc', 'auth-gateway', 'Identity, KYC & Permit', 'system', 'Security', 'Onboarding, vehicle eligibility, RBAC & masked contact checks.', 'http', 'http', { capacityRps: 2000, replicas: 2, baseLatencyMs: 14, autoScale: true }, '#4f46e5'),
  mkNode('rd-quote', 'stateless-service', 'Fare & Quote Service', 'api', 'Compute', 'Expiring route/ETA quotes, surge rules & serviceability checks.', 'http', 'json', { capacityRps: 2500, replicas: 2, baseLatencyMs: 22, autoScale: true }, '#2563eb'),
  mkNode('rd-loc', 'kafka-topic-partitions', 'Location Stream', 'event', 'Messaging', 'High-rate captain GPS pings & heartbeat leases.', 'event', 'event', { capacityRps: 8000, replicas: 3, baseLatencyMs: 4 }, '#7a8a00'),
  mkNode('rd-geo', 'redis-cache', 'Geo Index & Leases', 'database', 'Caching', 'Fresh eligible captain coordinates with short TTL leases.', 'http', 'json', { capacityRps: 7000, replicas: 3, baseLatencyMs: 2, cacheHitRate: 0.9 }, '#0d9488'),
  mkNode('rd-ride', 'stateless-service', 'Trip State Machine', 'api', 'Compute', 'Canonical ride lifecycle with monotonic version checks.', 'http', 'json', { capacityRps: 1800, replicas: 3, baseLatencyMs: 18, autoScale: true }, '#7a8a00'),
  mkNode('rd-match', 'distributed-lock', 'Matching & Offers', 'system', 'Reliability', 'Fanout ranking, offer expiry & atomic single-ride captain lock.', 'event', 'json', { capacityRps: 2200, replicas: 3, baseLatencyMs: 15 }, '#4f46e5'),
  mkNode('rd-pay', 'circuit-breaker', 'Payment / Wallet', 'api', 'Reliability', 'Post-trip capture, wallet debit, receipts & refund retries.', 'http', 'json', { capacityRps: 1200, replicas: 2, baseLatencyMs: 55 }, '#e11d48'),
  mkNode('rd-db', 'relational-database', 'Trip & Account DB', 'database', 'Database', 'ACID trip records, ledger entries, cancellations & audit logs.', 'sql', 'sql', { capacityRps: 1800, replicas: 2, baseLatencyMs: 13 }, '#d97706'),
  mkNode('rd-safety', 'waf-firewall', 'Safety / SOS Console', 'system', 'Security', 'Emergency escalation, incident cases & restricted operator audit.', 'event', 'json', { capacityRps: 1000, replicas: 2, baseLatencyMs: 12 }, '#e11d48'),
  mkNode('rd-notif', 'rabbitmq-exchange', 'Push / SMS Alerts', 'event', 'Messaging', 'Match details, arrival alerts & trip completion receipts.', 'event', 'event', { capacityRps: 2600, replicas: 2, baseLatencyMs: 10 }, '#d97706'),
];

const rideEdges: ModelConnection[] = [
  mkEdge('rd-e1', 'rd-gw', 'rd-kyc', 'KYC / Auth'),
  mkEdge('rd-e2', 'rd-gw', 'rd-quote', 'Fare Quote'),
  mkEdge('rd-e3', 'rd-gw', 'rd-ride', 'Request Ride'),
  mkEdge('rd-e4', 'rd-loc', 'rd-geo', 'Update GPS'),
  mkEdge('rd-e5', 'rd-ride', 'rd-match', 'SEARCHING'),
  mkEdge('rd-e6', 'rd-geo', 'rd-match', 'Nearby Captains'),
  mkEdge('rd-e7', 'rd-match', 'rd-db', 'Atomic Assign'),
  mkEdge('rd-e8', 'rd-ride', 'rd-db', 'Trip State'),
  mkEdge('rd-e9', 'rd-ride', 'rd-pay', 'Complete & Charge'),
  mkEdge('rd-e10', 'rd-db', 'rd-safety', 'SOS / Incident'),
  mkEdge('rd-e11', 'rd-match', 'rd-notif', 'Offer / Match Alert'),
];

// 4. Booking / Reservation Platform
const bookObjects: ModelObject[] = [
  mkNode('bk-gw', 'api-gateway', 'API Gateway / BFF', 'api', 'Traffic / API', 'Guest & supplier console ingress with hold abuse rate limits.', 'http', 'http', { capacityRps: 2200, replicas: 2, baseLatencyMs: 9, autoScale: true }, '#7a8a00'),
  mkNode('bk-search', 'search-engine', 'Search Projection', 'api', 'Compute', 'Fast candidate search; advisory availability revalidated at hold.', 'http', 'json', { capacityRps: 3200, replicas: 3, baseLatencyMs: 14, autoScale: true }, '#0d9488'),
  mkNode('bk-rate', 'redis-cache', 'Rates & Policy Cache', 'database', 'Caching', 'Date-wise rate plans, cancellation rules & expiring quotes.', 'http', 'json', { capacityRps: 4500, replicas: 2, baseLatencyMs: 4, cacheHitRate: 0.82 }, '#0d9488'),
  mkNode('bk-coord', 'stateless-service', 'Reservation Coord.', 'api', 'Compute', 'Orchestrates hold → payment → confirm without holding DB locks.', 'http', 'json', { capacityRps: 1100, replicas: 3, baseLatencyMs: 24, autoScale: true }, '#7a8a00'),
  mkNode('bk-inv', 'acid-transactions', 'Inventory Authority', 'database', 'Database', 'Atomic check across all nights/slots using SELECT FOR UPDATE.', 'sql', 'sql', { capacityRps: 1200, replicas: 2, baseLatencyMs: 16 }, '#d97706'),
  mkNode('bk-hold', 'scheduler', 'Hold Expiry Manager', 'system', 'Reliability', 'Expires unconfirmed holds and releases capacity exactly once.', 'event', 'sql', { capacityRps: 900, replicas: 2, baseLatencyMs: 12 }, '#4f46e5'),
  mkNode('bk-pay', 'circuit-breaker', 'Payment Adapter', 'api', 'Reliability', 'External authorize/capture/refund with idempotency keys.', 'http', 'json', { capacityRps: 800, replicas: 2, baseLatencyMs: 70 }, '#e11d48'),
  mkNode('bk-sup', 'retry-backoff', 'Supplier Connector', 'api', 'Reliability', 'External hotel/GDS sync with timeout & unknown-outcome handling.', 'http', 'json', { capacityRps: 600, replicas: 2, baseLatencyMs: 90 }, '#2563eb'),
  mkNode('bk-db', 'relational-database', 'Reservation DB', 'database', 'Database', 'Authoritative bookings, snapshots, unique refs & outbox.', 'sql', 'sql', { capacityRps: 1400, replicas: 2, baseLatencyMs: 13 }, '#d97706'),
  mkNode('bk-bus', 'kafka-topic-partitions', 'Outbox Events', 'event', 'Messaging', 'Triggers vouchers, reminders & external reconciliation.', 'event', 'event', { capacityRps: 3000, replicas: 2, baseLatencyMs: 6 }, '#7a8a00'),
  mkNode('bk-recon', 'background-worker', 'Reconciliation & Alerts', 'system', 'Observability', 'Detects mismatches, double supplier confirms & sends vouchers.', 'event', 'json', { capacityRps: 700, replicas: 2, baseLatencyMs: 25 }, '#059669'),
];

const bookEdges: ModelConnection[] = [
  mkEdge('bk-e1', 'bk-gw', 'bk-search', 'Search Dates'),
  mkEdge('bk-e2', 'bk-gw', 'bk-rate', 'Fetch Quote'),
  mkEdge('bk-e3', 'bk-gw', 'bk-coord', 'Hold & Book'),
  mkEdge('bk-e4', 'bk-coord', 'bk-inv', 'Atomic Hold'),
  mkEdge('bk-e5', 'bk-hold', 'bk-inv', 'Release Expired'),
  mkEdge('bk-e6', 'bk-coord', 'bk-pay', 'Authorize Pay'),
  mkEdge('bk-e7', 'bk-coord', 'bk-sup', 'Supplier Confirm'),
  mkEdge('bk-e8', 'bk-coord', 'bk-db', 'Commit Booking'),
  mkEdge('bk-e9', 'bk-inv', 'bk-db', 'Lock Row / Tx'),
  mkEdge('bk-e10', 'bk-db', 'bk-bus', 'Outbox CDC'),
  mkEdge('bk-e11', 'bk-bus', 'bk-recon', 'Voucher & Recon'),
];

// 5. Netflix-like Streaming Platform
const streamObjects: ModelObject[] = [
  mkNode('nf-gw', 'api-gateway', 'Edge / API Gateway', 'api', 'Traffic / API', 'Routes TV, mobile & web clients with regional routing & limits.', 'http', 'http', { capacityRps: 4000, replicas: 4, baseLatencyMs: 7, autoScale: true }, '#7a8a00'),
  mkNode('nf-id', 'auth-gateway', 'Identity & Profiles', 'system', 'Security', 'Sign-in, profiles, parental controls & entitlement checks.', 'http', 'http', { capacityRps: 3500, replicas: 3, baseLatencyMs: 11, autoScale: true }, '#4f46e5'),
  mkNode('nf-cat', 'search-engine', 'Catalog & Search', 'api', 'Compute', 'Localized titles, availability windows & fast regional filtering.', 'http', 'json', { capacityRps: 4500, replicas: 3, baseLatencyMs: 12, autoScale: true }, '#0d9488'),
  mkNode('nf-rec', 'redis-cache', 'Recommendation Cache', 'database', 'Caching', 'Personalized rows with graceful fallback to popular catalog.', 'http', 'json', { capacityRps: 5500, replicas: 3, baseLatencyMs: 4, cacheHitRate: 0.86 }, '#0d9488'),
  mkNode('nf-play', 'stateless-service', 'Playback Auth & Steer', 'api', 'Compute', 'Checks rights/DRM, picks best renditions & healthy CDN edge.', 'http', 'json', { capacityRps: 3000, replicas: 3, baseLatencyMs: 15, autoScale: true }, '#7a8a00'),
  mkNode('nf-cdn', 'cdn-edge-cache', 'Open Connect / CDN', 'system', 'Storage / CDN', 'ISP-local cache appliances delivering adaptive video segments.', 'any', 'any', { capacityRps: 12000, replicas: 6, baseLatencyMs: 5, cacheHitRate: 0.94 }, '#2563eb'),
  mkNode('nf-store', 'object-storage', 'Encoded Media Store', 'bucket', 'Storage / CDN', 'Immutable packaged renditions, subtitles & audio tracks.', 'binary', 'any', { capacityRps: 3500, replicas: 3, baseLatencyMs: 28 }, '#d97706'),
  mkNode('nf-enc', 'background-worker', 'Encoding & QC Pipeline', 'system', 'Compute', 'Validates studio source, encodes codec variants & runs QC.', 'event', 'binary', { capacityRps: 500, replicas: 4, baseLatencyMs: 45, autoScale: true }, '#059669'),
  mkNode('nf-mdb', 'relational-database', 'Metadata & Profiles DB', 'database', 'Database', 'Transactional catalog metadata, rights windows & accounts.', 'sql', 'sql', { capacityRps: 2200, replicas: 2, baseLatencyMs: 11 }, '#d97706'),
  mkNode('nf-bus', 'kafka-topic-partitions', 'Playback Event Bus', 'event', 'Messaging', 'QoE start, pause, rebuffer, bitrate & completion telemetry.', 'event', 'event', { capacityRps: 9000, replicas: 4, baseLatencyMs: 4 }, '#7a8a00'),
  mkNode('nf-obs', 'monitoring', 'QoE & Analytics', 'uiview', 'Observability', 'Monitors rebuffer ratio, CDN hit %, encode lag & errors.', 'event', 'json', { capacityRps: 4000, replicas: 2, baseLatencyMs: 9 }, '#059669'),
];

const streamEdges: ModelConnection[] = [
  mkEdge('nf-e1', 'nf-gw', 'nf-id', 'Auth & Profile'),
  mkEdge('nf-e2', 'nf-gw', 'nf-cat', 'Browse Titles'),
  mkEdge('nf-e3', 'nf-gw', 'nf-rec', 'Top Picks'),
  mkEdge('nf-e4', 'nf-gw', 'nf-play', 'Play Request'),
  mkEdge('nf-e5', 'nf-play', 'nf-mdb', 'Rights Check'),
  mkEdge('nf-e6', 'nf-play', 'nf-cdn', 'Steer OCA URL'),
  mkEdge('nf-e7', 'nf-enc', 'nf-store', 'Store Renditions'),
  mkEdge('nf-e8', 'nf-store', 'nf-cdn', 'Cache Fill'),
  mkEdge('nf-e9', 'nf-cdn', 'nf-bus', 'QoE Events'),
  mkEdge('nf-e10', 'nf-bus', 'nf-obs', 'Rebuffer Metrics'),
  mkEdge('nf-e11', 'nf-bus', 'nf-rec', 'Watch History'),
];

export const DEMO_WORKFLOWS: DemoWorkflow[] = [
  {
    id: 'demo-ecommerce',
    shortLabel: 'E-commerce',
    title: 'E-commerce Marketplace',
    tagline: 'Multi-vendor catalog, cart, idempotent checkout, inventory hold & fulfillment.',
    highlight: 'Oversell Prevention + Outbox',
    iconKey: 'api-gateway',
    accentBg: '#f7ffbf',
    accentBorder: '#d9ee45',
    accentColor: '#6b7a00',
    objects: ecomObjects,
    connections: ecomEdges,
    diagram: {
      id: 'diag-demo-ecommerce',
      name: 'E-commerce Marketplace',
      level: 1,
      domain: 'Demo Showcase',
      description: 'Generic multi-vendor marketplace reference inspired by Shopify commerce primitives and webhook patterns.',
      lastEdited: 'Reference Blueprint',
      pinned: true,
      placements: [
        { objectId: 'ec-gw', x: 60, y: 240, width: NODE_W, height: NODE_H },
        { objectId: 'ec-iam', x: 300, y: 50, width: NODE_W, height: NODE_H },
        { objectId: 'ec-cat', x: 300, y: 210, width: NODE_W, height: NODE_H },
        { objectId: 'ec-cart', x: 560, y: 120, width: NODE_W, height: NODE_H },
        { objectId: 'ec-check', x: 300, y: 390, width: NODE_W, height: NODE_H },
        { objectId: 'ec-inv', x: 560, y: 300, width: NODE_W, height: NODE_H },
        { objectId: 'ec-pay', x: 560, y: 470, width: NODE_W, height: NODE_H },
        { objectId: 'ec-cdb', x: 830, y: 300, width: NODE_W, height: NODE_H },
        { objectId: 'ec-bus', x: 1090, y: 300, width: NODE_W, height: NODE_H },
        { objectId: 'ec-ful', x: 1340, y: 180, width: NODE_W, height: NODE_H },
        { objectId: 'ec-notif', x: 1340, y: 410, width: NODE_W, height: NODE_H },
      ],
      comments: [
        { id: 'ec-c1', x: 640, y: 280, author: 'Design Note', text: 'Atomic conditional stock hold prevents overselling; search/cache stock is advisory only.', createdAt: 'Ref', resolved: false, replies: [] },
        { id: 'ec-c2', x: 910, y: 280, author: 'Design Note', text: 'Transactional outbox guarantees paid orders always reach fulfillment even across retries.', createdAt: 'Ref', resolved: false, replies: [] },
      ],
      flows: [
        {
          id: 'ec-flow-checkout',
          name: 'Checkout & Fulfillment',
          description: 'Idempotent buyer checkout from cart revalidation to shipment notification.',
          steps: [
            { id: 'ecs1', order: 1, connectionId: 'ec-e4', description: 'Buyer submits checkout; API Gateway routes with idempotency key.' },
            { id: 'ecs2', order: 2, connectionId: 'ec-e6', description: 'Inventory atomically reserves requested SKU quantities with expiry.' },
            { id: 'ecs3', order: 3, connectionId: 'ec-e7', description: 'Payment Adapter calls PSP; verified callback confirms PAID.' },
            { id: 'ecs4', order: 4, connectionId: 'ec-e8', description: 'Order state and outbox event commit atomically in DB.' },
            { id: 'ecs5', order: 5, connectionId: 'ec-e10', description: 'Outbox CDC publishes event to Event Bus.' },
            { id: 'ecs6', order: 6, connectionId: 'ec-e11', description: 'Fulfillment splits order lines by seller/warehouse for shipping.' },
          ],
        },
      ],
    },
    doc: {
      disclaimer: 'Generic multi-vendor reference architecture inspired by Shopify commerce primitives and webhook patterns (not Shopify internal architecture).',
      summary: 'Covers buyer storefront, catalog/search, cart & promotions, idempotent checkout, payment verification, atomic inventory reservation, multi-seller fulfillment, refunds and seller settlement.',
      actors: [
        'Buyer — browse, cart, checkout, payment, tracking & return',
        'Seller / Merchant — products, pricing, stock, fulfillment & return response',
        'Operations — moderation, support, fraud review, refunds & reconciliation',
        'External Systems — PSP, tax engine, warehouse, carrier & notification providers',
      ],
      requirements: [
        'Product catalog, categories, price versions, search index & seller listings',
        'Cart persistence, promotions, address & delivery option selection',
        'Idempotent checkout, authoritative payment state & expiring stock reservation',
        'Fulfillment split by seller/warehouse, tracking, cancellation & refunds',
        'RBAC permissions, audit logs, analytics & webhook integrations',
      ],
      responsibilities: [
        { component: 'Catalog', responsibility: 'Product identity, variants, seller listing, media and publish state' },
        { component: 'Search', responsibility: 'Query index & filters rebuilt from catalog changes (projection only)' },
        { component: 'Pricing / Promos', responsibility: 'Prices, discounts, tax estimates & checkout price snapshot' },
        { component: 'Inventory', responsibility: 'Sellable qty, atomic reservation, release & stock movements' },
        { component: 'Checkout / Order', responsibility: 'Revalidates cart, creates order & enforces lifecycle transitions' },
        { component: 'Payment Adapter', responsibility: 'PSP calls, signed webhook verification, idempotency & reconciliation' },
        { component: 'Fulfillment', responsibility: 'Splits lines, pick/pack jobs, carrier booking & tracking updates' },
        { component: 'Returns / Refunds', responsibility: 'Eligibility, inspection, refund workflow & restock disposition' },
      ],
      workflowSteps: [
        'Buyer adds items to cart; displayed stock/price is advisory until checkout.',
        'Checkout revalidates listing, price version, promo, tax, address & delivery.',
        'Inventory atomically reserves quantities with an expiry; reject if any required line fails.',
        'Order enters PAYMENT_PENDING with an idempotency key; payment starts via adapter.',
        'Verified PSP callback transitions order to PAID (redirect alone is never proof).',
        'Outbox event triggers seller/warehouse shipment split and customer notifications.',
        'Cancellation/return runs refund & restock independently with full audit trail.',
      ],
      entities: ['Product', 'Variant/SKU', 'SellerListing', 'PriceVersion', 'InventoryBalance', 'InventoryReservation', 'Cart', 'Order', 'OrderLine', 'PaymentAttempt', 'Shipment', 'Return', 'Refund', 'SellerSettlement', 'AuditEvent'],
      statePath: 'DRAFT → PAYMENT_PENDING → PAID → FULFILLMENT_PENDING → PARTIALLY_SHIPPED / SHIPPED → DELIVERED',
      reliability: [
        'Prevent overselling with atomic conditional reservation + unique constraints.',
        'Idempotency keys on checkout, payment initiation & webhook deduplication.',
        'Transactional outbox ensures no paid order misses fulfillment events.',
        'Verify signed PSP callbacks and reconcile settlements regularly.',
        'Rate-limit checkout/promo abuse and audit manual refunds or price edits.',
      ],
      sources: [
        { label: 'Shopify API Overview', url: 'https://shopify.dev/docs/api' },
        { label: 'Shopify Webhooks', url: 'https://shopify.dev/docs/apps/build/webhooks' },
        { label: 'Shopify Storefront Cart Guide', url: 'https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage' },
        { label: 'AWS Transactional Outbox', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html' },
        { label: 'OWASP Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
      ],
    },
  },
  {
    id: 'demo-food-delivery',
    shortLabel: 'Food Delivery',
    title: 'Food Delivery Platform',
    tagline: 'Zomato/Swiggy-style discovery, merchant POS prep, geo dispatch & live ETA.',
    highlight: 'Real-Time Geo Dispatch',
    iconKey: 'message-queue',
    accentBg: '#f0fdfa',
    accentBorder: '#99f6e4',
    accentColor: '#0d9488',
    objects: foodObjects,
    connections: foodEdges,
    diagram: {
      id: 'diag-demo-food',
      name: 'Food Delivery Platform',
      level: 1,
      domain: 'Demo Showcase',
      description: 'Generic food marketplace & real-time dispatch reference (Zomato/Swiggy style).',
      lastEdited: 'Reference Blueprint',
      pinned: true,
      placements: [
        { objectId: 'fd-gw', x: 60, y: 260, width: NODE_W, height: NODE_H },
        { objectId: 'fd-disc', x: 320, y: 70, width: NODE_W, height: NODE_H },
        { objectId: 'fd-geo', x: 590, y: 70, width: NODE_W, height: NODE_H },
        { objectId: 'fd-order', x: 320, y: 340, width: NODE_W, height: NODE_H },
        { objectId: 'fd-merch', x: 590, y: 320, width: NODE_W, height: NODE_H },
        { objectId: 'fd-pay', x: 590, y: 520, width: NODE_W, height: NODE_H },
        { objectId: 'fd-disp', x: 870, y: 110, width: NODE_W, height: NODE_H },
        { objectId: 'fd-db', x: 870, y: 370, width: NODE_W, height: NODE_H },
        { objectId: 'fd-bus', x: 1140, y: 300, width: NODE_W, height: NODE_H },
        { objectId: 'fd-notif', x: 1400, y: 170, width: NODE_W, height: NODE_H },
        { objectId: 'fd-obs', x: 1400, y: 420, width: NODE_W, height: NODE_H },
      ],
      comments: [
        { id: 'fd-c1', x: 900, y: 130, author: 'Design Note', text: 'Courier offer accept uses compare-and-set so concurrent offers never double-assign.', createdAt: 'Ref', resolved: false, replies: [] },
      ],
      flows: [
        {
          id: 'fd-flow-order',
          name: 'Order to Courier Delivery',
          description: 'Customer order through restaurant prep and geo-matched dispatch.',
          steps: [
            { id: 'fds1', order: 1, connectionId: 'fd-e1', description: 'Customer discovers nearby open restaurants filtered by delivery polygon.' },
            { id: 'fds2', order: 2, connectionId: 'fd-e3', description: 'Checkout revalidates menu version/stock and creates order.' },
            { id: 'fds3', order: 3, connectionId: 'fd-e4', description: 'Payment authorizes idempotently.' },
            { id: 'fds4', order: 4, connectionId: 'fd-e5', description: 'Restaurant accepts order and provides prep estimate.' },
            { id: 'fds5', order: 5, connectionId: 'fd-e6', description: 'Dispatch selects fresh couriers and locks acceptance atomically.' },
            { id: 'fds6', order: 6, connectionId: 'fd-e11', description: 'Live ETA, pickup & dropoff updates push to customer.' },
          ],
        },
      ],
    },
    doc: {
      disclaimer: 'Generic restaurant marketplace reference inspired by public DoorDash/Uber engineering articles (not private Zomato/Swiggy internals).',
      summary: 'Coordinates customers, restaurants/POS, delivery partners, geo discovery, dynamic ETA, real-time dispatch optimization, payments, refunds and settlements.',
      actors: [
        'Customer — geo search, menu browsing, checkout, tracking & support',
        'Restaurant / POS — accept/reject orders, stock/86 updates & prep ETA',
        'Delivery Partner — live location, offer accept, pickup & dropoff proof',
        'Operations — SLA monitoring, escalations, refunds & payouts',
      ],
      requirements: [
        'Geo-aware restaurant search, hours, delivery polygon & menu availability',
        'Price snapshots, fees/taxes/promotions & idempotent order creation',
        'Merchant acknowledgement, prep tracking & atomic courier assignment',
        'Live ETA updates, reassignment, cancellation & refund policies',
        'Consent-scoped location ingestion with limited retention',
      ],
      responsibilities: [
        { component: 'Discovery / Search', responsibility: 'Nearby open restaurants, cuisine filters & ranked lists' },
        { component: 'Availability / Menu', responsibility: 'Hours, item 86 status, modifiers & menu versioning' },
        { component: 'Order State Machine', responsibility: 'Canonical lifecycle separate from payment & delivery state' },
        { component: 'Merchant Integration', responsibility: 'Order delivery to POS/app, accept timeout & prep time' },
        { component: 'Dispatch', responsibility: 'Candidate courier matching, batching & reassignment' },
        { component: 'Geo / Location', responsibility: 'Fresh courier coordinates, map matching & ETA projection' },
        { component: 'Payments / Settlement', responsibility: 'Charges, refunds, merchant payouts & courier earnings' },
      ],
      workflowSteps: [
        'Customer picks address; discovery filters restaurants by polygon & hours.',
        'Checkout revalidates menu version, price snapshot & item availability.',
        'Order created idempotently in PAYMENT_PENDING; payment authorizes.',
        'Merchant accepts order with prep estimate (timeouts trigger escalation/cancel).',
        'Dispatch matches couriers using readiness time, travel time & capacity.',
        'Offer acceptance commits via compare-and-set to prevent double assignment.',
        'Pickup/dropoff emit timestamped events; settlement runs post-completion.',
      ],
      entities: ['Customer', 'Address', 'Merchant', 'StoreLocation', 'MenuVersion', 'MenuItem', 'Order', 'OrderLine', 'PaymentAttempt', 'Courier', 'CourierAvailability', 'LocationSample', 'DispatchOffer', 'Delivery', 'Refund', 'Settlement', 'SupportCase'],
      statePath: 'CREATED → PAYMENT_PENDING → PLACED → MERCHANT_ACCEPTED → PREPARING → READY_FOR_PICKUP → PICKED_UP → DELIVERED',
      reliability: [
        'Keep order, payment and delivery state machines independent.',
        'Reject stale updates with monotonic versions / conditional writes.',
        'Expire lost courier offers and atomically reopen for reassignment.',
        'Restrict live location access to active deliveries with minimal retention.',
        'Serve cached menus for discovery while strictly revalidating at checkout.',
      ],
      sources: [
        { label: 'DoorDash Dispatch ML & Optimization', url: 'https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/' },
        { label: 'DoorDash Next-Gen Dispatch Platform', url: 'https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/' },
        { label: 'DoorDash Real-Time Knowledge', url: 'https://careersatdoordash.com/blog/supercharging-doordashs-marketplace-decision-making-with-real-time-knowledge/' },
        { label: 'Uber Simulated Marketplace', url: 'https://www.uber.com/us/en/blog/simulated-marketplace/' },
        { label: 'AWS Transactional Outbox', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html' },
      ],
    },
  },
  {
    id: 'demo-ride-booking',
    shortLabel: 'Ride Booking',
    title: 'Ride Booking Platform',
    tagline: 'Rapido-style live captain matching, expiring fare quotes, leases & safety SOS.',
    highlight: 'Atomic Captain Leases',
    iconKey: 'load-balancer',
    accentBg: '#eef2ff',
    accentBorder: '#c7d2fe',
    accentColor: '#4f46e5',
    objects: rideObjects,
    connections: rideEdges,
    diagram: {
      id: 'diag-demo-ride',
      name: 'Ride Booking Platform',
      level: 1,
      domain: 'Demo Showcase',
      description: 'On-demand two-wheeler/ride-hailing blueprint with heartbeat leases & trip safety.',
      lastEdited: 'Reference Blueprint',
      pinned: true,
      placements: [
        { objectId: 'rd-gw', x: 60, y: 240, width: NODE_W, height: NODE_H },
        { objectId: 'rd-kyc', x: 310, y: 60, width: NODE_W, height: NODE_H },
        { objectId: 'rd-quote', x: 310, y: 220, width: NODE_W, height: NODE_H },
        { objectId: 'rd-ride', x: 310, y: 390, width: NODE_W, height: NODE_H },
        { objectId: 'rd-loc', x: 560, y: 60, width: NODE_W, height: NODE_H },
        { objectId: 'rd-geo', x: 820, y: 60, width: NODE_W, height: NODE_H },
        { objectId: 'rd-match', x: 820, y: 270, width: NODE_W, height: NODE_H },
        { objectId: 'rd-pay', x: 560, y: 460, width: NODE_W, height: NODE_H },
        { objectId: 'rd-db', x: 1090, y: 330, width: NODE_W, height: NODE_H },
        { objectId: 'rd-safety', x: 1340, y: 170, width: NODE_W, height: NODE_H },
        { objectId: 'rd-notif', x: 1340, y: 410, width: NODE_W, height: NODE_H },
      ],
      comments: [
        { id: 'rd-c1', x: 880, y: 40, author: 'Design Note', text: 'Captain online status is a short heartbeat lease — never a permanent boolean.', createdAt: 'Ref', resolved: false, replies: [] },
      ],
      flows: [
        {
          id: 'rd-flow-trip',
          name: 'Ride Request & Match',
          description: 'Expiring fare quote to atomic captain assignment and trip completion.',
          steps: [
            { id: 'rds1', order: 1, connectionId: 'rd-e2', description: 'Passenger gets expiring route/ETA & fare quote.' },
            { id: 'rds2', order: 2, connectionId: 'rd-e3', description: 'Ride created idempotently in SEARCHING state.' },
            { id: 'rds3', order: 3, connectionId: 'rd-e6', description: 'Matching queries fresh eligible captain leases.' },
            { id: 'rds4', order: 4, connectionId: 'rd-e7', description: 'Atomic assignment locks captain & cancels competing offers.' },
            { id: 'rds5', order: 5, connectionId: 'rd-e9', description: 'Trip completes, charges fare & generates receipt.' },
          ],
        },
      ],
    },
    doc: {
      disclaimer: 'Generic on-demand ride-hailing blueprint referencing Uber Engineering marketplace matching (not private Rapido internals).',
      summary: 'Handles passenger fare quotes, captain onboarding/KYC, high-rate GPS ingestion, heartbeat availability leases, atomic matching, trip lifecycle, SOS safety and payouts.',
      actors: [
        'Passenger — quote, book, track, cancel, SOS & pay',
        'Captain — online lease, accept/reject offers, pickup, trip & earnings',
        'Operations / Safety — KYC verification, SOS response & disputes',
      ],
      requirements: [
        'KYC/permit eligibility by vehicle type (bike, auto, cab)',
        'Pickup/dropoff geocoding, route ETA & expiring fare quote',
        'Live captain location stream with staleness rejection',
        'Atomic single-ride assignment with offer expiry & fanout cap',
        'Trip lifecycle, cancellation, SOS console, payments & earnings ledger',
      ],
      responsibilities: [
        { component: 'Identity / Eligibility', responsibility: 'Account, KYC, vehicle docs & eligibility gates' },
        { component: 'Quote / Fare', responsibility: 'Route estimate, fare rule version, surge & expiry' },
        { component: 'Location / Geo Index', responsibility: 'Fresh GPS coordinates & short heartbeat availability leases' },
        { component: 'Matching / Dispatch', responsibility: 'Candidate filtering, ranking & expiring offer manager' },
        { component: 'Trip State', responsibility: 'Monotonic versioned ride state machine & audit events' },
        { component: 'Payment / Settlement', responsibility: 'Capture, wallet debit, receipts & captain payouts' },
        { component: 'Safety / Support', responsibility: 'SOS escalation, masked calls, incidents & operator audit' },
      ],
      workflowSteps: [
        'Passenger chooses pickup/dropoff; API checks serviceability & safety rules.',
        'Fare service returns an expiring quote tied to a fare-rule version.',
        'Confirmation creates an idempotent ride request in SEARCHING state.',
        'Matcher filters fresh captain leases by vehicle, capacity & eligibility.',
        'Short-TTL offer goes out; acceptance atomically locks ride + captain.',
        'Competing offers cancel immediately; trip progresses arrival → dropoff.',
        'Completion captures payment/wallet, sends receipt & logs captain earnings.',
      ],
      entities: ['Passenger', 'Captain', 'Vehicle', 'Eligibility', 'Quote', 'LocationSample', 'AvailabilityLease', 'MatchRun', 'Offer', 'Ride', 'TripEvent', 'PaymentAttempt', 'LedgerEntry', 'SafetyCase', 'PayoutBatch'],
      statePath: 'REQUESTED → SEARCHING → MATCHED → CAPTAIN_ARRIVING → ARRIVED → IN_PROGRESS → COMPLETED',
      reliability: [
        'Use short heartbeat leases for captain online status; reject stale GPS.',
        'Atomic assignment prevents one captain from holding two active trips.',
        'Bound offer fanout and stop offers immediately upon match or cancel.',
        'Separate high-rate GPS streams from transactional trip/payment DB.',
        'Mask contact details and audit all safety/operator access.',
      ],
      sources: [
        { label: 'Uber Simulated Marketplace', url: 'https://www.uber.com/us/en/blog/simulated-marketplace/' },
        { label: 'AWS Saga Orchestration', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-orchestration.html' },
        { label: 'AWS Transactional Outbox', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html' },
        { label: 'OWASP Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
      ],
    },
  },
  {
    id: 'demo-booking',
    shortLabel: 'Booking / Hotels',
    title: 'Booking & Reservation',
    tagline: 'Hotel rooms & time slots with expiring holds and zero double-booking guarantees.',
    highlight: 'Zero Double-Booking',
    iconKey: 'database',
    accentBg: '#fffbeb',
    accentBorder: '#fde68a',
    accentColor: '#b45309',
    objects: bookObjects,
    connections: bookEdges,
    diagram: {
      id: 'diag-demo-booking',
      name: 'Booking & Reservation Platform',
      level: 1,
      domain: 'Demo Showcase',
      description: 'Reusable reservation blueprint for hotels, appointments, and supplier-synced capacity.',
      lastEdited: 'Reference Blueprint',
      pinned: true,
      placements: [
        { objectId: 'bk-gw', x: 60, y: 240, width: NODE_W, height: NODE_H },
        { objectId: 'bk-search', x: 310, y: 80, width: NODE_W, height: NODE_H },
        { objectId: 'bk-rate', x: 310, y: 240, width: NODE_W, height: NODE_H },
        { objectId: 'bk-coord', x: 310, y: 410, width: NODE_W, height: NODE_H },
        { objectId: 'bk-hold', x: 570, y: 80, width: NODE_W, height: NODE_H },
        { objectId: 'bk-inv', x: 570, y: 260, width: NODE_W, height: NODE_H },
        { objectId: 'bk-pay', x: 570, y: 450, width: NODE_W, height: NODE_H },
        { objectId: 'bk-sup', x: 830, y: 450, width: NODE_W, height: NODE_H },
        { objectId: 'bk-db', x: 830, y: 250, width: NODE_W, height: NODE_H },
        { objectId: 'bk-bus', x: 1090, y: 250, width: NODE_W, height: NODE_H },
        { objectId: 'bk-recon', x: 1340, y: 250, width: NODE_W, height: NODE_H },
      ],
      comments: [
        { id: 'bk-c1', x: 640, y: 240, author: 'Design Note', text: 'Never hold a DB transaction open across an external payment network call — use expiring holds.', createdAt: 'Ref', resolved: false, replies: [] },
      ],
      flows: [
        {
          id: 'bk-flow-reserve',
          name: 'Hold → Pay → Confirm',
          description: 'Safe multi-night room reservation preventing double-booking.',
          steps: [
            { id: 'bks1', order: 1, connectionId: 'bk-e1', description: 'Guest searches fast availability projection (advisory).' },
            { id: 'bks2', order: 2, connectionId: 'bk-e4', description: 'Authoritative inventory locks all requested nights atomically.' },
            { id: 'bks3', order: 3, connectionId: 'bk-e6', description: 'Payment authorizes outside DB transaction during hold window.' },
            { id: 'bks4', order: 4, connectionId: 'bk-e7', description: 'Supplier acknowledges booking (or marks CONFIRMATION_PENDING).' },
            { id: 'bks5', order: 5, connectionId: 'bk-e11', description: 'Voucher issued and reconciliation checks external alignment.' },
          ],
        },
      ],
    },
    doc: {
      disclaimer: 'Reusable reservation blueprint referencing Booking.com connectivity docs & PostgreSQL locking primitives (not Booking.com internal diagram).',
      summary: 'Covers hotel rooms and appointment slots: fast advisory search, rate plans, authoritative atomic holds with expiry, payment orchestration, supplier sync and reconciliation.',
      actors: [
        'Guest / Customer — search, hold, pay, cancel/modify & voucher',
        'Supplier / Property — publish rates, calendar capacity & confirm',
        'Operations — reconciliation queue & overbooking resolution',
      ],
      requirements: [
        'Search/filter by destination, dates, guests, price & policy',
        'Rate plans, cancellation terms, restrictions & expiring quotes',
        'Atomic hold covering every night/slot in the booking range',
        'Supplier confirmation sync, explicit pending states & reconciliation',
        'Independent cancellation/refund tracking under original policy version',
      ],
      responsibilities: [
        { component: 'Search Projection', responsibility: 'Fast candidate lookup; always revalidated before booking' },
        { component: 'Rate / Policy', responsibility: 'Date-range pricing, occupancy rules & cancellation terms' },
        { component: 'Authoritative Inventory', responsibility: 'Atomic allocation/hold via row locks or serializable tx' },
        { component: 'Hold Manager', responsibility: 'Expiring holds, safe lazy expiry check & single release' },
        { component: 'Reservation Coordinator', responsibility: 'Orchestrates hold, payment, supplier & confirm states' },
        { component: 'Reconciliation', responsibility: 'Catches stale inventory, duplicates & external mismatches' },
      ],
      workflowSteps: [
        'Search reads fast projection; quote attaches rate, policy version & expiry.',
        'Authoritative inventory atomically holds every night/slot in one safe tx.',
        'External payment runs outside the DB transaction before hold expires.',
        'Success confirms booking (or enters CONFIRMATION_PENDING awaiting supplier).',
        'Failed/expired holds release capacity exactly once via idempotent transitions.',
        'Outbox creates vouchers/notifications; cancellation computes policy penalty.',
      ],
      entities: ['Resource/Property', 'UnitType', 'InventoryByDate', 'RatePlan', 'Restriction', 'Quote', 'InventoryHold', 'Reservation', 'PaymentAttempt', 'Cancellation', 'Refund', 'SupplierMessage', 'ReconciliationCase'],
      statePath: 'HOLD_PENDING → HELD → PAYMENT_PENDING → CONFIRMED',
      reliability: [
        'Never keep a PostgreSQL row lock open during external payment calls.',
        'Use SELECT FOR UPDATE or serializable tx across all nights in one step.',
        'Treat supplier timeouts as unknown outcomes until reconciled.',
        'Show cancellation deadlines with explicit time zones before confirm.',
        'Notification outages must never invalidate a confirmed reservation.',
      ],
      sources: [
        { label: 'Booking.com Overbooking Guide', url: 'https://developers.booking.com/connectivity/docs/con-faq-reservations-troubleshooting' },
        { label: 'PostgreSQL Transaction Isolation', url: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
        { label: 'PostgreSQL Row Locking', url: 'https://www.postgresql.org/docs/current/sql-select.html' },
        { label: 'AWS Saga Orchestration', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-orchestration.html' },
      ],
    },
  },
  {
    id: 'demo-streaming',
    shortLabel: 'Streaming',
    title: 'Video Streaming Platform',
    tagline: 'Netflix-style catalog, playback auth, Open Connect CDN steering & encode pipeline.',
    highlight: 'CDN Steering + Media Pipeline',
    iconKey: 'cdn-edge',
    accentBg: '#eff6ff',
    accentBorder: '#bfdbfe',
    accentColor: '#2563eb',
    objects: streamObjects,
    connections: streamEdges,
    diagram: {
      id: 'diag-demo-streaming',
      name: 'Video Streaming Platform',
      level: 1,
      domain: 'Demo Showcase',
      description: 'On-demand streaming architecture separating control-plane auth from CDN data plane.',
      lastEdited: 'Reference Blueprint',
      pinned: true,
      placements: [
        { objectId: 'nf-gw', x: 60, y: 240, width: NODE_W, height: NODE_H },
        { objectId: 'nf-id', x: 310, y: 50, width: NODE_W, height: NODE_H },
        { objectId: 'nf-cat', x: 310, y: 210, width: NODE_W, height: NODE_H },
        { objectId: 'nf-rec', x: 310, y: 390, width: NODE_W, height: NODE_H },
        { objectId: 'nf-play', x: 580, y: 170, width: NODE_W, height: NODE_H },
        { objectId: 'nf-mdb', x: 580, y: 390, width: NODE_W, height: NODE_H },
        { objectId: 'nf-enc', x: 840, y: 450, width: NODE_W, height: NODE_H },
        { objectId: 'nf-store', x: 840, y: 270, width: NODE_W, height: NODE_H },
        { objectId: 'nf-cdn', x: 1090, y: 170, width: NODE_W, height: NODE_H },
        { objectId: 'nf-bus', x: 1340, y: 170, width: NODE_W, height: NODE_H },
        { objectId: 'nf-obs', x: 1340, y: 390, width: NODE_W, height: NODE_H },
      ],
      comments: [
        { id: 'nf-c1', x: 1150, y: 145, author: 'Design Note', text: 'Isolate control-plane outages from video segment delivery using short-lived signed CDN URLs.', createdAt: 'Ref', resolved: false, replies: [] },
      ],
      flows: [
        {
          id: 'nf-flow-play',
          name: 'Playback & CDN Steering',
          description: 'Authorized play request through DRM/CDN steering to adaptive streaming.',
          steps: [
            { id: 'nfs1', order: 1, connectionId: 'nf-e4', description: 'Client requests playback manifest from Edge Gateway.' },
            { id: 'nfs2', order: 2, connectionId: 'nf-e5', description: 'Playback service verifies entitlement, region & maturity rules.' },
            { id: 'nfs3', order: 3, connectionId: 'nf-e6', description: 'Steering picks healthy nearby OCA/CDN edge & returns signed URL.' },
            { id: 'nfs4', order: 4, connectionId: 'nf-e9', description: 'Client streams adaptive segments and emits QoE events.' },
            { id: 'nfs5', order: 5, connectionId: 'nf-e10', description: 'Analytics monitors rebuffer ratio and CDN cache hit rate.' },
          ],
        },
      ],
    },
    doc: {
      disclaimer: 'Reference VOD streaming design built from public Netflix TechBlog & Open Connect material (not official internal architecture).',
      summary: 'Separates catalog, identity/profiles, entitlement, playback steering & media encoding from high-bandwidth ISP-edge CDN video delivery.',
      actors: [
        'Member — TV, mobile, tablet or web browsing & adaptive playback',
        'Content Operations — source media, metadata, subtitles & publish',
        'Platform Operations — encoding pipelines, CDN health & QoE monitoring',
      ],
      requirements: [
        'Sign-in, profiles, parental controls & regional entitlement checks',
        'Catalog browse/search, personalized rows & continue-watching',
        'Secure playback auth & adaptive bitrate stream steering',
        'Idempotent media ingest, multi-codec encoding, QC & packaging',
        'High-volume QoE telemetry separated from transactional DBs',
      ],
      responsibilities: [
        { component: 'Edge / API Gateway', responsibility: 'Routing, rate limits, auth integration & regional failover' },
        { component: 'Identity / Profile', responsibility: 'Accounts, language, parental controls & session security' },
        { component: 'Catalog / Search', responsibility: 'Localized titles, metadata & release/rights windows' },
        { component: 'Recommendation', responsibility: 'Ranked rows with safe fallback to popular catalog' },
        { component: 'Playback Auth / Steering', responsibility: 'Entitlement, DRM, renditions & healthy CDN URL selection' },
        { component: 'Media Pipeline', responsibility: 'Validation, encoding variants, QC & immutable packaging' },
        { component: 'Open Connect / CDN', responsibility: 'ISP-local edge caching & low-rebuffer video delivery' },
      ],
      workflowSteps: [
        'Content ops uploads source media; ingest validates tracks & rights windows.',
        'Orchestrator fans out encoding, artwork, audio & subtitle packaging jobs.',
        'QC-approved immutable assets publish to object storage and warm CDN caches.',
        'Member hits Play; playback auth verifies subscription, region & device policy.',
        'Steering returns renditions + healthy nearby OCA/CDN endpoint & DRM flow.',
        'Player adapts bitrate dynamically and streams QoE telemetry to event bus.',
      ],
      entities: ['Account', 'Profile', 'Title', 'MediaAsset', 'Rendition', 'PlaybackSession', 'ViewingEvent'],
      statePath: 'INGESTED → VALIDATED → ENCODING → QC_PASSED → PUBLISHED → STREAMING',
      reliability: [
        'Isolate recommendation/analytics failures from playback start.',
        'Use short-lived signed URLs and DRM — never expose permanent media links.',
        'Retry encoding failures with backoff; send permanent errors to review queue.',
        'Monitor start latency, rebuffer ratio, CDN hit % and encode queue age.',
        'Enforce rights-expiry deletions across origin, caches and derived assets.',
      ],
      sources: [
        { label: 'Netflix Open Connect Overview (PDF)', url: 'https://openconnect.netflix.com/Open-Connect-Overview.pdf' },
        { label: 'Netflix Open Connect Program', url: 'https://openconnect.netflix.com/en/' },
        { label: 'Netflix Video Pipeline Microservices', url: 'https://netflixtechblog.com/rebuilding-netflix-video-processing-pipeline-with-microservices-4e5e6310e359' },
        { label: 'High-Quality Encoding at Scale', url: 'https://netflixtechblog.com/high-quality-video-encoding-at-scale-d159db052746' },
      ],
    },
  },
];
