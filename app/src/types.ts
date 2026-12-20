export type C4Level = 1 | 2 | 3;

export type ObjectKind =
  | 'person'
  | 'bot'
  | 'system'
  | 'group'
  | 'webapp'
  | 'api'
  | 'database'
  | 'bucket'
  | 'app'
  | 'controller'
  | 'library'
  | 'event'
  | 'uiview'
  | 'client';

export type ObjectStatus = 'live' | 'future' | 'deprecated' | 'removed';

export type SvgRuntimeState = 'active' | 'off' | 'error';
export type SvgNodeMode = 'executable' | 'design_only';

export interface NodeSimConfig {
  capacityRps: number;
  replicas: number;
  baseLatencyMs: number;
  cacheHitRate?: number; // 0..0.98 for caches/CDN
  autoScale?: boolean;
  failureRate?: number; // 0..1 injected failure rate
}

export interface ModelObject {
  id: string;
  name: string;
  kind: ObjectKind;
  level: C4Level;
  description: string;
  status: ObjectStatus;
  tags: string[];
  technology: string[];
  teamId?: string;
  parentObjectId?: string;
  links: { label: string; url: string }[];
  updatedAt: string;
  // Optional fields for 242 SVG Library / AI System Design Platform nodes
  svgSlug?: string;
  runtimeState?: SvgRuntimeState;
  nodeMode?: SvgNodeMode;
  inPortType?: string;
  outPortType?: string;
  registryCategory?: string;
  registryGroup?: 'system-design' | 'dsa' | 'ai-ml';
  accentColor?: string;
  // Optional production simulation specs
  simConfig?: NodeSimConfig;
}

export interface ModelConnection {
  id: string;
  sourceId: string;
  targetId: string;
  label: string;
  description: string;
  technology: string[];
  direction: 'one-way' | 'two-way';
  status: ObjectStatus;
  tags: string[];
}

export interface DiagramPlacement {
  objectId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DiagramComment {
  id: string;
  x: number;
  y: number;
  author: string;
  text: string;
  createdAt: string;
  resolved: boolean;
  replies: { id: string; author: string; text: string; createdAt: string }[];
}

export interface DiagramFlowStep {
  id: string;
  connectionId: string;
  description: string;
  order: number;
}

export interface DiagramFlow {
  id: string;
  name: string;
  description: string;
  steps: DiagramFlowStep[];
}

export interface Diagram {
  id: string;
  name: string;
  level: C4Level;
  domain: string;
  parentObjectId?: string;
  description: string;
  lastEdited: string;
  pinned?: boolean;
  placements: DiagramPlacement[];
  comments: DiagramComment[];
  flows: DiagramFlow[];
}

export interface DraftRecord {
  id: string;
  name: string;
  status: 'open' | 'merged' | 'closed';
  author: string;
  createdAt: string;
  description: string;
}

export interface AdrRecord {
  id: string;
  title: string;
  status: 'proposed' | 'accepted' | 'superseded' | 'rejected';
  context: string;
  decision: string;
  consequences: string;
  relatedObjectIds: string[];
  updatedAt: string;
}

export interface TeamRecord {
  id: string;
  name: string;
  color: string;
  members: string[];
  description: string;
}

export interface HistoryEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface LandscapeState {
  name: string;
  version: string;
  objects: ModelObject[];
  connections: ModelConnection[];
  diagrams: Diagram[];
  drafts: DraftRecord[];
  adrs: AdrRecord[];
  teams: TeamRecord[];
  history: HistoryEntry[];
  activeDraftId: string | null;
}

export interface ActiveFilters {
  query: string;
  tags: string[];
  technologies: string[];
  statuses: ObjectStatus[];
  teamIds: string[];
}

export type AppView = 'editor' | 'overview';

export type OverviewSection =
  | 'overview'
  | 'diagrams'
  | 'model-objects'
  | 'model-viewer'
  | 'model-connections'
  | 'flows'
  | 'dependencies'
  | 'drafts'
  | 'adrs'
  | 'teams'
  | 'technologies'
  | 'history';

export interface ChecklistState {
  firstDiagram: boolean;
  firstObject: boolean;
  firstConnection: boolean;
  zoomIntoObject: boolean;
  addDetails: boolean;
  connectMcp: boolean;
}
