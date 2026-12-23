import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  Check,
  Copy,
  Layers,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { KIND_MAP } from '../data/catalog';
import type { SvgRegistryEntry } from '../data/svgRegistry';
import type { SimulationResult } from '../simulation/engine';
import { AnimatedSystemIcon, type SystemIconKey } from './AnimatedSystemIcons';
import { N8nNodeCard } from './N8nSystemNode';
import {
  ActiveFilters,
  Diagram,
  DiagramComment,
  DiagramPlacement,
  ModelConnection,
  ModelObject,
  ObjectKind,
  TeamRecord,
} from '../types';

interface DiagramCanvasProps {
  svgRef?: React.RefObject<SVGSVGElement>;
  diagram: Diagram;
  allObjects: ModelObject[];
  allConnections: ModelConnection[];
  allDiagrams: Diagram[];
  teams: TeamRecord[];
  zoom: number;
  pan: { x: number; y: number };
  selectedObjectId: string | null;
  selectedConnectionId: string | null;
  filters: ActiveFilters;
  activeFlowId: string | null;
  activeFlowStepIndex: number | null;
  commentMode: boolean;
  onPanChange: (pan: { x: number; y: number }) => void;
  onWheelZoom: (deltaY: number) => void;
  onSelectObject: (id: string | null) => void;
  onSelectConnection: (id: string | null) => void;
  onMovePlacement: (objectId: string, x: number, y: number) => void;
  onResizePlacement: (objectId: string, width: number, height: number) => void;
  onDoubleClickCanvas: (x: number, y: number, kind?: ObjectKind) => void;
  onCreateConnection: (sourceId: string, targetId: string) => void;
  onFlipConnection: (connId: string) => void;
  onDeleteConnection: (connId: string) => void;
  onDuplicateObject: (objectId: string) => void;
  onRemoveFromDiagram: (objectId: string) => void;
  onZoomIntoObject: (objectId: string) => void;
  onAddComment: (x: number, y: number, text: string) => void;
  onReplyComment: (commentId: string, text: string) => void;
  onToggleResolveComment: (commentId: string) => void;
  onDeleteComment: (commentId: string) => void;
  onLoadSample: () => void;
  onDropSvgNode?: (entry: SvgRegistryEntry, x: number, y: number) => void;
  invalidEdgeIds?: Set<string>;
  simResult?: SimulationResult | null;
}

const renderKindIcon = (kind: ObjectKind, color: string) => {
  const keyMap: Record<ObjectKind, SystemIconKey> = {
    person: 'person',
    bot: 'llm-ai',
    system: 'microservice',
    group: 'dag-workflow',
    webapp: 'cdn-edge',
    uiview: 'cdn-edge',
    api: 'api-gateway',
    controller: 'api-gateway',
    database: 'database',
    bucket: 'object-storage',
    app: 'microservice',
    library: 'feature-store',
    event: 'event-bus',
    client: 'person',
  };
  return <AnimatedSystemIcon iconKey={keyMap[kind] ?? 'microservice'} color={color} className="w-4 h-4 shrink-0" />;
};

// Compute intersection point of a ray from rect center toward (tx, ty) with the rect border
function rectEdgePoint(p: DiagramPlacement, tx: number, ty: number) {
  const cx = p.x + p.width / 2;
  const cy = p.y + p.height / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const hw = p.width / 2 + 4;
  const hh = p.height / 2 + 4;
  const sx = Math.abs(dx) > 0 ? hw / Math.abs(dx) : Infinity;
  const sy = Math.abs(dy) > 0 ? hh / Math.abs(dy) : Infinity;
  const scale = Math.min(sx, sy);
  return { x: cx + dx * scale, y: cy + dy * scale };
}

// n8n-style smooth horizontal/vertical Bezier path between nodes
function n8nBezierPath(
  srcP: DiagramPlacement,
  tgtP: DiagramPlacement,
  srcIsTile = false,
  tgtIsTile = false
) {
  const srcCx = srcP.x + srcP.width / 2;
  const srcCy = srcIsTile ? srcP.y + 44 : srcP.y + srcP.height / 2;
  const tgtCx = tgtP.x + tgtP.width / 2;
  const tgtCy = tgtIsTile ? tgtP.y + 44 : tgtP.y + tgtP.height / 2;
  const srcHalfW = srcIsTile ? 44 : srcP.width / 2;
  const tgtHalfW = tgtIsTile ? 44 : tgtP.width / 2;
  const dx = tgtCx - srcCx;
  const dy = tgtCy - srcCy;

  if (Math.abs(dx) >= Math.abs(dy) * 0.6) {
    const goRight = dx >= 0;
    const startX = goRight ? srcCx + srcHalfW : srcCx - srcHalfW;
    const startY = srcCy;
    const endX = goRight ? tgtCx - tgtHalfW : tgtCx + tgtHalfW;
    const endY = tgtCy;
    const handle = Math.max(52, Math.abs(endX - startX) * 0.45);
    const cp1x = startX + (goRight ? handle : -handle);
    const cp2x = endX + (goRight ? -handle : handle);
    return {
      start: { x: startX, y: startY },
      end: { x: endX, y: endY },
      pathD: `M ${startX} ${startY} C ${cp1x} ${startY}, ${cp2x} ${endY}, ${endX} ${endY}`,
      labelX: 0.125 * startX + 0.375 * cp1x + 0.375 * cp2x + 0.125 * endX,
      labelY: (startY + endY) / 2,
    };
  }

  const goDown = dy >= 0;
  const startX = srcCx;
  const startY = goDown ? srcP.y + (srcIsTile ? 120 : srcP.height) : srcP.y;
  const endX = tgtCx;
  const endY = goDown ? tgtP.y : tgtP.y + (tgtIsTile ? 120 : tgtP.height);
  const handle = Math.max(48, Math.abs(endY - startY) * 0.45);
  const cp1y = startY + (goDown ? handle : -handle);
  const cp2y = endY + (goDown ? -handle : handle);
  return {
    start: { x: startX, y: startY },
    end: { x: endX, y: endY },
    pathD: `M ${startX} ${startY} C ${startX} ${cp1y}, ${endX} ${cp2y}, ${endX} ${endY}`,
    labelX: (startX + endX) / 2,
    labelY: 0.125 * startY + 0.375 * cp1y + 0.375 * cp2y + 0.125 * endY,
  };
}

type ContextMenuState =
  | { type: 'canvas'; screenX: number; screenY: number; canvasX: number; canvasY: number }
  | { type: 'node'; screenX: number; screenY: number; objectId: string }
  | { type: 'connection'; screenX: number; screenY: number; connId: string }
  | null;

export const DiagramCanvas: React.FC<DiagramCanvasProps> = ({
  svgRef,
  diagram,
  allObjects,
  allConnections,
  allDiagrams,
  teams,
  zoom,
  pan,
  selectedObjectId,
  selectedConnectionId,
  filters,
  activeFlowId,
  activeFlowStepIndex,
  commentMode,
  onPanChange,
  onWheelZoom,
  onSelectObject,
  onSelectConnection,
  onMovePlacement,
  onResizePlacement,
  onDoubleClickCanvas,
  onCreateConnection,
  onFlipConnection,
  onDeleteConnection,
  onDuplicateObject,
  onRemoveFromDiagram,
  onZoomIntoObject,
  onAddComment,
  onReplyComment,
  onToggleResolveComment,
  onDeleteComment,
  onLoadSample,
  onDropSvgNode,
  invalidEdgeIds,
  simResult,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingPan, setDraggingPan] = useState<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [draggingNode, setDraggingNode] = useState<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [resizingNode, setResizingNode] = useState<{ id: string; startX: number; startY: number; origW: number; origH: number } | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<{ sourceId: string; mouseX: number; mouseY: number } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState>(null);

  const [openCommentId, setOpenCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [pendingCommentPos, setPendingCommentPos] = useState<{ x: number; y: number } | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    return {
      x: ((rect ? clientX - rect.left : clientX) - pan.x) / zoom,
      y: ((rect ? clientY - rect.top : clientY) - pan.y) / zoom,
    };
  };

  // Global window listeners so dragging/resizing/panning/connecting stay smooth even at high speed
  // and never get stuck if the cursor leaves the canvas before releasing.
  const latestRef = useRef({
    pan,
    zoom,
    draggingPan,
    draggingNode,
    resizingNode,
    connectingFrom,
    onPanChange,
    onMovePlacement,
    onResizePlacement,
    onCreateConnection,
  });
  latestRef.current = {
    pan,
    zoom,
    draggingPan,
    draggingNode,
    resizingNode,
    connectingFrom,
    onPanChange,
    onMovePlacement,
    onResizePlacement,
    onCreateConnection,
  };

  const isInteracting = Boolean(draggingPan || draggingNode || resizingNode || connectingFrom);
  useEffect(() => {
    if (!isInteracting) return;

    const handleMove = (e: MouseEvent) => {
      const s = latestRef.current;
      if (s.resizingNode) {
        const dx = (e.clientX - s.resizingNode.startX) / s.zoom;
        const dy = (e.clientY - s.resizingNode.startY) / s.zoom;
        s.onResizePlacement(
          s.resizingNode.id,
          Math.max(120, Math.round(s.resizingNode.origW + dx)),
          Math.max(96, Math.round(s.resizingNode.origH + dy))
        );
        return;
      }
      if (s.draggingNode) {
        const dx = (e.clientX - s.draggingNode.startX) / s.zoom;
        const dy = (e.clientY - s.draggingNode.startY) / s.zoom;
        s.onMovePlacement(
          s.draggingNode.id,
          Math.round(s.draggingNode.origX + dx),
          Math.round(s.draggingNode.origY + dy)
        );
        return;
      }
      if (s.connectingFrom) {
        const rect = containerRef.current?.getBoundingClientRect();
        const x = ((rect ? e.clientX - rect.left : e.clientX) - s.pan.x) / s.zoom;
        const y = ((rect ? e.clientY - rect.top : e.clientY) - s.pan.y) / s.zoom;
        setConnectingFrom((prev) => (prev ? { ...prev, mouseX: x, mouseY: y } : null));
        return;
      }
      if (s.draggingPan) {
        s.onPanChange({
          x: s.draggingPan.origX + (e.clientX - s.draggingPan.startX),
          y: s.draggingPan.origY + (e.clientY - s.draggingPan.startY),
        });
      }
    };

    const handleUp = (e: MouseEvent) => {
      const s = latestRef.current;
      if (s.connectingFrom) {
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-node-id]') as HTMLElement | null;
        const targetId = hit?.getAttribute('data-node-id');
        if (targetId && targetId !== s.connectingFrom.sourceId) {
          s.onCreateConnection(s.connectingFrom.sourceId, targetId);
        }
      }
      setDraggingPan(null);
      setDraggingNode(null);
      setResizingNode(null);
      setConnectingFrom(null);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isInteracting]);

  const placedNodes = diagram.placements
    .map((p) => {
      const obj = allObjects.find((o) => o.id === p.objectId);
      return obj ? { placement: p, obj } : null;
    })
    .filter((item): item is { placement: DiagramPlacement; obj: ModelObject } => item !== null)
    .sort((a, b) => {
      if (a.obj.kind === 'group' && b.obj.kind !== 'group') return -1;
      if (a.obj.kind !== 'group' && b.obj.kind === 'group') return 1;
      return 0;
    });

  const placementMap = new Map(placedNodes.map((item) => [item.obj.id, item.placement]));
  const visibleConnections = allConnections.filter(
    (c) => placementMap.has(c.sourceId) && placementMap.has(c.targetId)
  );

  const activeFlow = activeFlowId ? diagram.flows.find((f) => f.id === activeFlowId) : null;
  const flowStepByConnId = new Map<string, number>();
  activeFlow?.steps.forEach((s, idx) => flowStepByConnId.set(s.connectionId, idx + 1));

  const query = filters.query.trim().toLowerCase();
  const hasAnyFilter =
    Boolean(query) ||
    filters.tags.length > 0 ||
    filters.technologies.length > 0 ||
    filters.statuses.length > 0 ||
    filters.teamIds.length > 0;

  const objectMatches = (obj: ModelObject) => {
    if (!hasAnyFilter) return true;
    if (query) {
      const hit =
        obj.name.toLowerCase().includes(query) ||
        obj.kind.toLowerCase().includes(query) ||
        obj.description.toLowerCase().includes(query) ||
        obj.tags.some((t) => t.toLowerCase().includes(query)) ||
        obj.technology.some((t) => t.toLowerCase().includes(query));
      if (!hit) return false;
    }
    if (filters.tags.length > 0 && !filters.tags.some((t) => obj.tags.includes(t))) return false;
    if (filters.technologies.length > 0 && !filters.technologies.some((t) => obj.technology.includes(t)))
      return false;
    if (filters.statuses.length > 0 && !filters.statuses.includes(obj.status)) return false;
    if (filters.teamIds.length > 0 && (!obj.teamId || !filters.teamIds.includes(obj.teamId)))
      return false;
    return true;
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={(e) => {
        if (e.button !== 0) return;
        setContextMenu(null);
        if (commentMode) {
          const pt = toCanvasCoords(e.clientX, e.clientY);
          setPendingCommentPos(pt);
          setNewCommentText('');
          return;
        }
        setOpenCommentId(null);
        onSelectObject(null);
        onSelectConnection(null);
        setDraggingPan({ startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y });
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        if ((e.target as HTMLElement).closest('[data-node-id]')) return;
        const pt = toCanvasCoords(e.clientX, e.clientY);
        setContextMenu({
          type: 'canvas',
          screenX: e.clientX,
          screenY: e.clientY,
          canvasX: Math.round(pt.x - 100),
          canvasY: Math.round(pt.y - 54),
        });
      }}
      onDragOver={(e) => {
        if (!onDropSvgNode) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        if (!isDragOver) setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsDragOver(false);
        }
      }}
      onDrop={(e) => {
        setIsDragOver(false);
        if (!onDropSvgNode) return;
        const raw = e.dataTransfer.getData('application/x-sds-svg-node');
        if (!raw) return;
        e.preventDefault();
        try {
          const entry = JSON.parse(raw) as SvgRegistryEntry;
          const pt = toCanvasCoords(e.clientX, e.clientY);
          onDropSvgNode(entry, Math.round(pt.x - 72), Math.round(pt.y - 44));
        } catch {
          // ignore invalid drop payload
        }
      }}
      onDoubleClick={(e) => {
        if ((e.target as HTMLElement).closest('[data-node-id]')) return;
        const pt = toCanvasCoords(e.clientX, e.clientY);
        onDoubleClickCanvas(Math.round(pt.x - 100), Math.round(pt.y - 54), 'system');
      }}
      onWheel={(e) => onWheelZoom(e.deltaY)}
      className={`relative w-full h-full overflow-hidden background-dots ${
        commentMode
          ? 'cursor-crosshair'
          : draggingPan || draggingNode
          ? 'cursor-grabbing'
          : 'cursor-default'
      } ${isDragOver ? 'ring-2 ring-inset ring-n8n-400 bg-n8n-400/5' : ''}`}
      style={{ backgroundPosition: `${pan.x}px ${pan.y + 10}px` }}
    >
      {isDragOver && (
        <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 rounded-full bg-n8n-400 text-neutral-900 text-xs font-semibold shadow-lg">
          Drop node here
        </div>
      )}
      {/* Empty State — n8n "Add first step..." */}
      {placedNodes.length === 0 && (
        <div
          data-testid="empty-diagram-helper"
          className="pointer-events-auto absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center gap-4 z-10"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDoubleClickCanvas(520, 310, 'system');
            }}
            className="w-24 h-24 rounded-xl border-2 border-dashed border-rock-600 hover:border-n8n-400 bg-rock-925/80 hover:bg-rock-850 flex items-center justify-center text-rock-300 hover:text-n8n-400 transition shadow-lg"
            title="Add first step"
          >
            <Plus className="w-8 h-8" />
          </button>
          <p className="text-sm font-medium text-rock-200 leading-snug">
            Add first step…
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onLoadSample();
            }}
            className="px-3.5 py-2 rounded-lg bg-rock-800 hover:bg-rock-700 border border-rock-600 text-xs font-medium text-n8n-300 flex items-center gap-1.5 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Load sample workflow</span>
          </button>
        </div>
      )}

      {/* Transformed Canvas Layer */}
      <div
        className="absolute inset-0 origin-top-left pointer-events-none"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
      >
        {/* SVG Connections */}
        <svg
          ref={svgRef}
          className="overflow-visible absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <marker
              id="arrow-default"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#9e6199" />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#e1ff00" />
            </marker>
          </defs>

          {visibleConnections.map((conn) => {
            const srcP = placementMap.get(conn.sourceId);
            const tgtP = placementMap.get(conn.targetId);
            if (!srcP || !tgtP) return null;

            const srcObj = allObjects.find((o) => o.id === conn.sourceId);
            const tgtObj = allObjects.find((o) => o.id === conn.targetId);
            const { start, end, pathD, labelX, labelY } = n8nBezierPath(
              srcP,
              tgtP,
              Boolean(srcObj?.svgSlug),
              Boolean(tgtObj?.svgSlug)
            );
            const isSelected = selectedConnectionId === conn.id;
            const stepNum = flowStepByConnId.get(conn.id);
            const isCurrentStep =
              activeFlowStepIndex !== null && stepNum === activeFlowStepIndex + 1;
            const isInFlow = stepNum !== undefined;
            const dimmed = activeFlow && !isInFlow;
            const isInvalid = invalidEdgeIds?.has(conn.id) ?? false;
            const edgeSim = simResult?.edgeResults[conn.id];
            const stroke = isInvalid
              ? '#ef4444'
              : edgeSim?.status === 'overloaded' || edgeSim?.status === 'offline'
              ? '#ef4444'
              : edgeSim?.status === 'warning'
              ? '#f59e0b'
              : edgeSim?.status === 'healthy' && edgeSim.rps > 0
              ? '#16a34a'
              : isSelected || isInFlow
              ? '#e1ff00'
              : conn.status === 'future'
              ? '#7c3aed'
              : '#9e6199';

            const labelWidth = Math.min(220, Math.max(70, (conn.label?.length || 0) * 6.5 + (stepNum ? 44 : 22)));

            return (
              <g
                key={conn.id}
                className="pointer-events-auto cursor-pointer"
                style={{ opacity: dimmed ? 0.22 : 1 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectConnection(conn.id);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setContextMenu({
                    type: 'connection',
                    screenX: e.clientX,
                    screenY: e.clientY,
                    connId: conn.id,
                  });
                }}
              >
                <path d={pathD} fill="none" stroke="transparent" strokeWidth={16} />
                <path
                  d={pathD}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isSelected || isCurrentStep ? 2.8 : isInFlow ? 2.4 : 2}
                  strokeDasharray={isInvalid ? '5 4' : isInFlow || conn.status === 'future' ? '6 4' : undefined}
                  markerEnd={isSelected || isInFlow ? 'url(#arrow-active)' : 'url(#arrow-default)'}
                  markerStart={
                    conn.direction === 'two-way'
                      ? isSelected || isInFlow
                        ? 'url(#arrow-active)'
                        : 'url(#arrow-default)'
                      : undefined
                  }
                />
                {/* n8n Connection Endpoints */}
                <circle cx={start.x} cy={start.y} r={3.5} fill={stroke} />
                <circle cx={end.x} cy={end.y} r={3} fill={stroke} opacity={0.7} />
                {/* Live Simulated Traffic Flow Particle */}
                {edgeSim && edgeSim.rps > 0 && edgeSim.status !== 'offline' && (
                  <circle r={4} fill={stroke}>
                    <animateMotion
                      dur={`${Math.max(0.55, Math.min(2.6, 1800 / Math.max(200, edgeSim.rps))).toFixed(2)}s`}
                      repeatCount="indefinite"
                      path={pathD}
                    />
                  </circle>
                )}
                {(conn.label || stepNum) && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-labelWidth / 2}
                      y={-12}
                      width={labelWidth}
                      height={24}
                      rx={12}
                      fill={isCurrentStep ? '#f9ffcf' : 'var(--pill-bg)'}
                      stroke={isSelected || isInFlow ? '#e1ff00' : '#9e6199'}
                      strokeWidth={isCurrentStep ? 1.5 : 1}
                    />
                    {stepNum && (
                      <g transform={`translate(${-labelWidth / 2 + 12}, 0)`}>
                        <circle r={8} fill="#e1ff00" />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#171717"
                          fontSize={10}
                          fontWeight={700}
                        >
                          {stepNum}
                        </text>
                      </g>
                    )}
                    <text
                      x={stepNum ? 9 : 0}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={isCurrentStep ? '#171717' : 'var(--pill-text)'}
                      fontSize={11.5}
                      fontWeight={600}
                    >
                      {conn.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {connectingFrom && (() => {
            const srcP = placementMap.get(connectingFrom.sourceId);
            if (!srcP) return null;
            const s = rectEdgePoint(srcP, connectingFrom.mouseX, connectingFrom.mouseY);
            return (
              <line
                x1={s.x}
                y1={s.y}
                x2={connectingFrom.mouseX}
                y2={connectingFrom.mouseY}
                stroke="#e1ff00"
                strokeWidth={2.2}
                strokeDasharray="6 4"
                markerEnd="url(#arrow-active)"
              />
            );
          })()}
        </svg>

        {/* Nodes */}
        {placedNodes.map(({ placement, obj }) => {
          const meta = KIND_MAP[obj.kind];
          const isSelected = selectedObjectId === obj.id;
          const matches = objectMatches(obj);
          const team = teams.find((t) => t.id === obj.teamId);
          const childDiagram = allDiagrams.find((d) => d.parentObjectId === obj.id);

          return (
            <div
              key={obj.id}
              data-node-id={obj.id}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              onMouseDown={(e) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                e.preventDefault();
                setContextMenu(null);
                onSelectObject(obj.id);
                setDraggingNode({
                  id: obj.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: placement.x,
                  origY: placement.y,
                });
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSelectObject(obj.id);
                setContextMenu({
                  type: 'node',
                  screenX: e.clientX,
                  screenY: e.clientY,
                  objectId: obj.id,
                });
              }}
                style={{
                  left: placement.x,
                  top: placement.y,
                  width: placement.width,
                  height: obj.svgSlug ? placement.height : undefined,
                  minHeight: placement.height,
                  borderColor: obj.svgSlug
                    ? 'transparent'
                    : isSelected
                    ? '#e1ff00'
                    : meta.border,
                  opacity: matches ? 1 : 0.22,
                }}
                className={`pointer-events-auto absolute rounded-xl group transition-shadow select-none cursor-grab active:cursor-grabbing ${
                  obj.svgSlug
                    ? 'border-0 p-0 bg-transparent flex items-start justify-center'
                    : `border p-3.5 ${
                        obj.kind === 'group'
                          ? 'bg-rock-925/60 border-dashed'
                          : obj.status === 'future'
                          ? 'bg-rock-925 border-dashed shadow-sm'
                          : 'bg-rock-925 shadow-sm hover:shadow-md'
                      }`
                } ${
                  !obj.svgSlug && isSelected
                    ? 'ring-2 ring-n8n-400/70 shadow-[0_0_24px_rgba(225,255,0,0.35)]'
                    : ''
                }`}
            >
              {obj.svgSlug ? (
                <>
                  <N8nNodeCard
                    selected={isSelected}
                    state={simResult?.nodeResults[obj.id]?.suggestedState ?? obj.runtimeState ?? 'active'}
                    meta={{
                      slug: obj.svgSlug,
                      name: obj.name,
                      subtitle: obj.description,
                      category: obj.registryCategory,
                      group: obj.registryGroup,
                      accent: obj.accentColor,
                      mode: obj.nodeMode,
                      inPort: obj.inPortType,
                      outPort: obj.outPortType,
                    }}
                  />
                  {childDiagram && (
                    <button
                      type="button"
                      data-testid={`drill-badge-${obj.id}`}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onZoomIntoObject(obj.id);
                      }}
                      title={`Open internal L${childDiagram.level} diagram: ${childDiagram.name}`}
                      className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-n8n-400 hover:bg-n8n-500 border border-neutral-900/20 text-neutral-900 text-[9.5px] font-extrabold shadow-md whitespace-nowrap transition"
                    >
                      <span>L{childDiagram.level} Internals</span>
                      <ArrowUpRight className="w-2.5 h-2.5" />
                    </button>
                  )}
                </>
              ) : (
                <>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ backgroundColor: meta.badgeBg, color: meta.accent }}
                >
                  {renderKindIcon(obj.kind, meta.accent)}
                  <span>{meta.label}</span>
                </span>
                <div className="flex items-center gap-1">
                  {obj.status !== 'live' && (
                    <span className="px-1.5 py-0.5 rounded bg-violet-500/20 text-[#6d28d9] dark:text-[#c4b5fd] text-[9px] font-semibold uppercase">
                      {obj.status}
                    </span>
                  )}
                  <span className="text-[10px] text-rock-500 font-mono">L{obj.level}</span>
                </div>
              </div>

              <div className="mt-2 text-sm font-semibold text-rock-0 leading-snug truncate">
                {obj.name}
              </div>

              {obj.description && (
                <p className="mt-1 text-[11px] text-rock-400 line-clamp-2 leading-relaxed">
                  {obj.description}
                </p>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-1">
                {obj.technology.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="px-1.5 py-0.5 rounded bg-rock-800 text-[10px] text-rock-200 border border-rock-750"
                  >
                    {tech}
                  </span>
                ))}
                {team && (
                  <span
                    className="px-1.5 py-0.5 rounded text-[10px] font-medium border border-rock-750"
                    style={{ color: team.color, backgroundColor: 'var(--canvas-bg)' }}
                  >
                    {team.name}
                  </span>
                )}
              </div>

              {/* Drill-down Button for L1/L2 Objects */}
              {obj.level < 3 && obj.kind !== 'person' && obj.kind !== 'bot' && obj.kind !== 'group' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onZoomIntoObject(obj.id);
                  }}
                  title={childDiagram ? `Open ${childDiagram.name}` : `Zoom into ${obj.name} (create L${obj.level + 1} diagram)`}
                  className={`${
                    childDiagram ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  } mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rock-800 hover:bg-rock-700 border border-rock-700 text-[10px] text-cyan-300 transition`}
                >
                  <ArrowUpRight className="w-3 h-3" />
                  <span>{childDiagram ? 'Open child diagram' : `Drill into L${obj.level + 1}`}</span>
                </button>
              )}
                </>
              )}

              {/* Connection Port */}
              <button
                type="button"
                title="Drag to another object to connect"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  const pt = toCanvasCoords(e.clientX, e.clientY);
                  setConnectingFrom({ sourceId: obj.id, mouseX: pt.x, mouseY: pt.y });
                }}
                className={`opacity-0 group-hover:opacity-100 absolute h-6 w-6 rounded-md bg-rock-925 border border-n8n-400 text-n8n-400 flex items-center justify-center shadow-sm hover:bg-n8n-400 hover:text-neutral-900 transition ${
                  obj.svgSlug
                    ? 'right-[calc(50%-56px)] top-[32px]'
                    : '-right-3 top-1/2 -translate-y-1/2'
                }`}
              >
                <Plus className="w-3 h-3" />
              </button>

              {/* Group / Node Resize Handle */}
              <div
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setResizingNode({
                    id: obj.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origW: placement.width,
                    origH: placement.height,
                  });
                }}
                title="Drag to resize"
                className="opacity-0 group-hover:opacity-100 absolute right-1 bottom-1 h-3 w-3 rounded-sm border-r-2 border-b-2 border-rock-400 cursor-se-resize"
              />

              {/* Live Production Simulation Telemetry Pill */}
              {simResult?.nodeResults[obj.id] && (() => {
                const nr = simResult.nodeResults[obj.id];
                const pillCls =
                  nr.status === 'crashed' || nr.status === 'overloaded' || nr.status === 'offline'
                    ? 'bg-red-600 text-white border-red-700'
                    : nr.status === 'warning' || nr.status === 'shedding' || nr.status === 'circuit_open'
                    ? 'bg-amber-500 text-neutral-950 border-amber-600'
                    : 'bg-emerald-600 text-white border-emerald-700';
                const label =
                  nr.status === 'offline'
                    ? 'OFFLINE'
                    : nr.status === 'crashed'
                    ? `CRASH ${nr.utilizationPct}%`
                    : nr.status === 'overloaded'
                    ? `OVLD ${nr.utilizationPct}%`
                    : nr.status === 'shedding'
                    ? `429 SHED ${nr.errorRatePct}%`
                    : nr.status === 'circuit_open'
                    ? 'CB OPEN'
                    : `${nr.utilizationPct}% · ${nr.p95LatencyMs}ms`;
                return (
                  <div
                    className={`pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full text-[9px] font-bold font-mono whitespace-nowrap border shadow-sm z-10 ${pillCls}`}
                  >
                    {label}
                  </div>
                );
              })()}
            </div>
          );
        })}

        {/* Pending New Comment Pin Composer */}
        {pendingCommentPos && (
          <div
            style={{ left: pendingCommentPos.x, top: pendingCommentPos.y }}
            onMouseDown={(e) => e.stopPropagation()}
            className="pointer-events-auto absolute z-30 w-64 rounded-xl border border-cyan-400/60 bg-rock-925 p-3 shadow-2xl space-y-2"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-cyan-300">
              <span>New comment</span>
              <button
                type="button"
                onClick={() => setPendingCommentPos(null)}
                className="text-rock-400 hover:text-rock-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              autoFocus
              rows={2}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Write a comment or review note..."
              className="w-full rounded-lg bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-xs text-rock-0 focus:outline-none focus:border-cyan-400"
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setPendingCommentPos(null)}
                className="px-2 py-1 rounded text-xs text-rock-400 hover:text-rock-0"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newCommentText.trim()) return;
                  onAddComment(pendingCommentPos.x, pendingCommentPos.y, newCommentText.trim());
                  setPendingCommentPos(null);
                  setNewCommentText('');
                }}
                className="px-2.5 py-1 rounded-md bg-n8n-400 hover:bg-n8n-500 text-white text-xs font-semibold"
              >
                Post
              </button>
            </div>
          </div>
        )}

        {/* Existing Comment Pins & Interactive Threads */}
        {diagram.comments.map((c: DiagramComment) => {
          const isOpen = openCommentId === c.id;
          return (
            <div
              key={c.id}
              style={{ left: c.x, top: c.y }}
              onMouseDown={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <button
                type="button"
                onClick={() => setOpenCommentId(isOpen ? null : c.id)}
                className={`h-7 w-7 rounded-full flex items-center justify-center shadow-lg border-2 border-rock-925 transition ${
                  c.resolved ? 'bg-emerald-500 text-white' : 'bg-n8n-400 text-neutral-900'
                }`}
                title={c.text}
              >
                {c.resolved ? <Check className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
              </button>

              {isOpen && (
                <div className="absolute left-9 top-0 w-72 rounded-xl border border-rock-750 bg-rock-925 p-3 shadow-2xl space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-cyan-300">{c.author}</div>
                      <div className="text-[10px] text-rock-500">{c.createdAt}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleResolveComment(c.id)}
                        className="px-1.5 py-0.5 rounded bg-rock-800 hover:bg-rock-700 text-[10px] text-emerald-400"
                      >
                        {c.resolved ? 'Reopen' : 'Resolve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteComment(c.id);
                          setOpenCommentId(null);
                        }}
                        className="text-rock-500 hover:text-red-400 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-rock-100 leading-relaxed">{c.text}</p>

                  {c.replies.length > 0 && (
                    <div className="border-t border-rock-800 pt-2 space-y-1.5">
                      {c.replies.map((r) => (
                        <div key={r.id} className="rounded-lg bg-rock-900 p-2">
                          <div className="flex justify-between text-[10px]">
                            <span className="font-semibold text-rock-200">{r.author}</span>
                            <span className="text-rock-500">{r.createdAt}</span>
                          </div>
                          <p className="mt-0.5 text-rock-300">{r.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!replyText.trim()) return;
                      onReplyComment(c.id, replyText.trim());
                      setReplyText('');
                    }}
                    className="flex gap-1.5 pt-1 border-t border-rock-800"
                  >
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Reply..."
                      className="flex-1 rounded-md bg-rock-900 border border-rock-750 px-2 py-1 text-xs text-rock-0 focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="submit"
                      className="h-7 w-7 rounded-md bg-rock-800 hover:bg-rock-700 flex items-center justify-center text-cyan-300"
                    >
                      <Send className="w-3 h-3" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <div
          style={{ left: contextMenu.screenX, top: contextMenu.screenY }}
          onMouseDown={(e) => e.stopPropagation()}
          className="fixed z-50 w-52 rounded-xl border border-rock-750 bg-rock-925 shadow-2xl py-1.5 text-xs text-rock-150"
        >
          {contextMenu.type === 'canvas' && (
            <>
              <button
                type="button"
                onClick={() => {
                  onDoubleClickCanvas(contextMenu.canvasX, contextMenu.canvasY, 'system');
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-rock-800 flex items-center gap-2"
              >
                <Box className="w-3.5 h-3.5 text-cyan-300" />
                Add System
              </button>
              <button
                type="button"
                onClick={() => {
                  onDoubleClickCanvas(contextMenu.canvasX, contextMenu.canvasY, 'person');
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-rock-800 flex items-center gap-2"
              >
                <User className="w-3.5 h-3.5 text-sky-400" />
                Add Person
              </button>
              <button
                type="button"
                onClick={() => {
                  onDoubleClickCanvas(contextMenu.canvasX, contextMenu.canvasY, 'group');
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-rock-800 flex items-center gap-2"
              >
                <Layers className="w-3.5 h-3.5 text-rock-300" />
                Add Group
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingCommentPos({ x: contextMenu.canvasX + 100, y: contextMenu.canvasY + 54 });
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-rock-800 flex items-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5 text-cyan-300" />
                Add Comment here
              </button>
            </>
          )}

          {contextMenu.type === 'node' && (
            <>
              <button
                type="button"
                onClick={() => {
                  onZoomIntoObject(contextMenu.objectId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-rock-800 flex items-center gap-2"
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-cyan-300" />
                Zoom into object
              </button>
              <button
                type="button"
                onClick={() => {
                  onDuplicateObject(contextMenu.objectId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-rock-800 flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5 text-rock-300" />
                Duplicate object
              </button>
              <div className="my-1 border-t border-rock-800" />
              <button
                type="button"
                onClick={() => {
                  onRemoveFromDiagram(contextMenu.objectId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-red-500/15 text-[#b91c1c] dark:text-[#fca5a5] flex items-center gap-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove from diagram
              </button>
            </>
          )}

          {contextMenu.type === 'connection' && (
            <>
              <button
                type="button"
                onClick={() => {
                  onFlipConnection(contextMenu.connId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-rock-800"
              >
                Flip direction
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteConnection(contextMenu.connId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-red-500/15 text-[#b91c1c] dark:text-[#fca5a5] flex items-center gap-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete connection
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
