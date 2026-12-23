import { useEffect, useRef, useState } from 'react';
import { AiArchitectModal } from './components/AiArchitectModal';
import { AiChatDrawer } from './components/AiChatDrawer';
import { BottomToolbar } from './components/BottomToolbar';
import { ComponentLibraryDrawer } from './components/ComponentLibraryDrawer';
import { DiagramCanvas } from './components/DiagramCanvas';
import {
  ExportModal,
  McpModal,
  PromptModal,
  SearchModal,
  ShareModal,
  ShortcutsModal,
} from './components/EditorModals';
import { DiagramsPopup } from './components/DiagramsPopup';
import { FloatingNav } from './components/FloatingNav';
import { HeroPage } from './components/HeroPage';
import { ObjectInspector } from './components/ObjectInspector';
import { SimulationLabDrawer } from './components/SimulationLabDrawer';
import { ToolDocsDrawer } from './components/ToolDocsDrawer';
import { WhiteboardNoteDrawer } from './components/WhiteboardNoteDrawer';
import { demoSignOut, getCurrentUser, type DemoUser } from './data/auth';
import type { GeneratedArchitecture } from './ai/aiArchitect';
import { KIND_MAP, SAMPLE_LANDSCAPE_PATCH } from './data/catalog';
import type { DemoWorkflow } from './data/demoWorkflows';
import { validateDiagramGraph, type SvgRegistryEntry } from './data/svgRegistry';
import {
  DEFAULT_REQUEST_PROFILE,
  buildProductionTemplate,
  runArchitectureSimulation,
  type SimRequestProfile,
  type SimScenarioId,
  type SimulationResult,
} from './simulation/engine';
import {
  ActiveFilters,
  Diagram,
  LandscapeState,
  ModelObject,
  NodeSimConfig,
  ObjectKind,
  SvgRuntimeState,
} from './types';

function getUserStorageKey(userId: string): string {
  return `sds-user-landscape-v1-${userId}`;
}

function createEmptyUserLandscape(ownerName?: string): LandscapeState {
  return {
    name: ownerName ? `${ownerName}'s Workspace` : 'My Workspace',
    version: 'latest',
    objects: [],
    connections: [],
    diagrams: [
      {
        id: `diag-${Date.now()}`,
        name: 'Untitled Workflow',
        level: 1,
        domain: 'Personal',
        description: '',
        lastEdited: 'Today',
        pinned: false,
        placements: [],
        comments: [],
        flows: [],
      },
    ],
    drafts: [],
    adrs: [],
    teams: [],
    history: [],
    activeDraftId: null,
  };
}

function readUserLandscape(targetUser: DemoUser | null): LandscapeState {
  if (!targetUser) return createEmptyUserLandscape();
  try {
    const saved = localStorage.getItem(getUserStorageKey(targetUser.id));
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.diagrams) && parsed.diagrams.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore invalid storage
  }
  return createEmptyUserLandscape(targetUser.name);
}

const EMPTY_FILTERS: ActiveFilters = {
  query: '',
  tags: [],
  technologies: [],
  statuses: [],
  teamIds: [],
};

const nowLabel = () => {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export function App() {
  const svgRef = useRef<SVGSVGElement>(null);

  const [user, setUser] = useState<DemoUser | null>(() => getCurrentUser());
  const [showHero, setShowHero] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [landscape, setLandscape] = useState<LandscapeState>(() =>
    readUserLandscape(getCurrentUser())
  );

  const [undoStack, setUndoStack] = useState<LandscapeState[]>([]);
  const [redoStack, setRedoStack] = useState<LandscapeState[]>([]);

  const [activeDiagramId, setActiveDiagramId] = useState<string>(landscape.diagrams[0].id);
  const [navHistory, setNavHistory] = useState<{ diagramId: string }[]>([
    { diagramId: landscape.diagrams[0].id },
  ]);
  const [navIdx, setNavIdx] = useState(0);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  const [filters, setFilters] = useState<ActiveFilters>(EMPTY_FILTERS);
  const [activeFlowId, setActiveFlowId] = useState<string | null>(null);
  const [activeFlowStepIndex, setActiveFlowStepIndex] = useState<number | null>(null);
  const [commentMode, setCommentMode] = useState(false);

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [diagramsPopupOpen, setDiagramsPopupOpen] = useState(false);
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [mcpModalOpen, setMcpModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiGeneratedArch, setAiGeneratedArch] = useState<GeneratedArchitecture | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [docsInitialSlug, setDocsInitialSlug] = useState<string | null>(null);
  const [simLabOpen, setSimLabOpen] = useState(false);
  const [simScenario, setSimScenario] = useState<SimScenarioId>('users_1k');
  const [simUsers, setSimUsers] = useState<number>(1000);
  const [simProfile, setSimProfile] = useState<SimRequestProfile>(DEFAULT_REQUEST_PROFILE);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sds-theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('sds-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    if (isDemoMode || !user) return;
    try {
      localStorage.setItem(getUserStorageKey(user.id), JSON.stringify(landscape));
    } catch {
      // ignore quota
    }
  }, [landscape, isDemoMode, user]);

  const commit = (
    updater: (state: LandscapeState) => LandscapeState,
    log?: { action: string; target: string }
  ) => {
    setUndoStack((u) => [...u.slice(-24), landscape]);
    setRedoStack([]);
    setLandscape((prev) => {
      const next = updater(prev);
      if (!log) return next;
      return {
        ...next,
        history: [
          {
            id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            actor: 'Kecome',
            action: log.action,
            target: log.target,
            timestamp: nowLabel(),
          },
          ...next.history.slice(0, 49),
        ],
      };
    });
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, landscape]);
    setLandscape(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, landscape]);
    setLandscape(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((v) => !v);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !isInput) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (e.key === 'Escape') {
        setSearchModalOpen(false);
        setPromptModalOpen(false);
        setShareModalOpen(false);
        setExportModalOpen(false);
        setShortcutsModalOpen(false);
        setMcpModalOpen(false);
        setAiModalOpen(false);
        setCommentMode(false);
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && !isInput) {
        if (selectedObjectId) {
          removeFromActiveDiagram(selectedObjectId);
        } else if (selectedConnectionId) {
          deleteConnection(selectedConnectionId);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const activeDiagram =
    landscape.diagrams.find((d) => d.id === activeDiagramId) ?? landscape.diagrams[0];

  const navigateTo = (nextDiagramId: string, flowId?: string) => {
    const nextHist = navHistory.slice(0, navIdx + 1);
    nextHist.push({ diagramId: nextDiagramId });
    setNavHistory(nextHist);
    setNavIdx(nextHist.length - 1);
    setActiveDiagramId(nextDiagramId);
    setSelectedObjectId(null);
    setSelectedConnectionId(null);
    setActiveFlowId(flowId ?? null);
    setActiveFlowStepIndex(flowId ? 0 : null);
  };

  const addObjectToDiagram = (x: number, y: number, kind: ObjectKind = 'system', customName?: string) => {
    const meta = KIND_MAP[kind];
    const objId = `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newObj: ModelObject = {
      id: objId,
      name: customName ?? `New ${meta.label}`,
      kind,
      level: meta.level,
      description: '',
      status: 'live',
      tags: [],
      technology: [],
      links: [],
      updatedAt: 'Today',
    };
    commit(
      (s) => ({
        ...s,
        objects: [...s.objects, newObj],
        diagrams: s.diagrams.map((d) =>
          d.id === activeDiagram.id
            ? {
                ...d,
                placements: [
                  ...d.placements,
                  {
                    objectId: objId,
                    x,
                    y,
                    width: meta.defaultWidth,
                    height: meta.defaultHeight,
                  },
                ],
              }
            : d
        ),
      }),
      { action: 'added object', target: newObj.name }
    );
    setSelectedObjectId(objId);
    setSelectedConnectionId(null);
    setLibraryOpen(false);
  };

  const graphValidation = validateDiagramGraph(
    activeDiagram,
    landscape.objects,
    landscape.connections
  );

  const handleAddSvgNode = (
    entry: SvgRegistryEntry,
    coords?: { x: number; y: number },
    keepLibraryOpen = false
  ) => {
    const objId = `svg-${entry.slug}-${Date.now().toString(36)}`;
    const count = activeDiagram.placements.length;
    const x = coords ? coords.x : 180 + (count % 4) * 200;
    const y = coords ? coords.y : 120 + Math.floor(count / 4) * 168;
    const kind: ObjectKind =
      entry.category === 'database'
        ? 'database'
        : entry.category === 'storage'
        ? 'bucket'
        : entry.category === 'traffic'
        ? 'api'
        : entry.group === 'ai-ml'
        ? 'bot'
        : 'system';

    const newObj: ModelObject = {
      id: objId,
      name: entry.name,
      kind,
      level: 2,
      description: entry.subtitle,
      status: 'live',
      tags: [entry.group, entry.category, entry.mode],
      technology: [entry.categoryLabel, entry.mode === 'executable' ? 'Sim' : 'Design-Only'],
      links: [],
      updatedAt: 'Today',
      svgSlug: entry.slug,
      runtimeState: 'active',
      nodeMode: entry.mode,
      inPortType: entry.ports.inputs[0]?.dataType,
      outPortType: entry.ports.outputs[0]?.dataType,
      registryCategory: entry.categoryLabel,
      registryGroup: entry.group,
      accentColor: entry.accent,
    };

    commit(
      (s) => ({
        ...s,
        objects: [...s.objects, newObj],
        diagrams: s.diagrams.map((d) =>
          d.id === activeDiagram.id
            ? {
                ...d,
                placements: [
                  ...d.placements,
                  { objectId: objId, x, y, width: 144, height: 132 },
                ],
              }
            : d
        ),
      }),
      { action: 'added SVG node', target: entry.name }
    );
    if (keepLibraryOpen) {
      setSelectedObjectId(null);
      setSelectedConnectionId(null);
    } else {
      setSelectedObjectId(objId);
      setSelectedConnectionId(null);
      setLibraryOpen(false);
    }
  };

  const placedSvgObjects = activeDiagram.placements
    .map((p) => landscape.objects.find((o) => o.id === p.objectId))
    .filter((o): o is ModelObject => Boolean(o?.svgSlug));
  const allActive =
    placedSvgObjects.length === 0 ||
    placedSvgObjects.some((o) => (o.runtimeState ?? 'active') === 'active');

  const handleSetAllSvgStates = (state: SvgRuntimeState) => {
    const placedIds = new Set(activeDiagram.placements.map((p) => p.objectId));
    commit(
      (s) => ({
        ...s,
        objects: s.objects.map((o) =>
          placedIds.has(o.id) && o.svgSlug ? { ...o, runtimeState: state } : o
        ),
      }),
      { action: `set SVG nodes ${state}`, target: activeDiagram.name }
    );
  };

  const removeFromActiveDiagram = (objectId: string) => {
    const obj = landscape.objects.find((o) => o.id === objectId);
    commit(
      (s) => ({
        ...s,
        diagrams: s.diagrams.map((d) =>
          d.id === activeDiagram.id
            ? { ...d, placements: d.placements.filter((p) => p.objectId !== objectId) }
            : d
        ),
      }),
      obj ? { action: 'removed from diagram', target: obj.name } : undefined
    );
    setSelectedObjectId(null);
  };

  const deleteModelObject = (objectId: string) => {
    const obj = landscape.objects.find((o) => o.id === objectId);
    commit(
      (s) => ({
        ...s,
        objects: s.objects.filter((o) => o.id !== objectId),
        connections: s.connections.filter(
          (c) => c.sourceId !== objectId && c.targetId !== objectId
        ),
        diagrams: s.diagrams.map((d) => ({
          ...d,
          placements: d.placements.filter((p) => p.objectId !== objectId),
        })),
      }),
      obj ? { action: 'deleted object', target: obj.name } : undefined
    );
    setSelectedObjectId(null);
  };

  const handleRunSimulation = (
    nextScenario?: SimScenarioId,
    nextUsers?: number,
    overrideLandscape?: LandscapeState,
    nextProfile?: SimRequestProfile
  ) => {
    const src = overrideLandscape ?? landscape;
    const diag = src.diagrams.find((d) => d.id === activeDiagramId) ?? src.diagrams[0];
    const sc = nextScenario ?? simScenario;
    const users = nextUsers ?? simUsers;
    const prof = nextProfile ?? simProfile;
    const res = runArchitectureSimulation(diag, src.objects, src.connections, sc, users, prof);
    setSimResult(res);
    setSimLabOpen(true);
  };

  const handleLoadProdTemplate = () => {
    const tpl = buildProductionTemplate();
    const nextState: LandscapeState = {
      ...landscape,
      objects: [
        ...landscape.objects.filter((o) => !o.id.startsWith('prod-')),
        ...tpl.objects,
      ],
      connections: [
        ...landscape.connections.filter((c) => !c.id.startsWith('pc-')),
        ...tpl.connections,
      ],
      diagrams: landscape.diagrams.map((d) =>
        d.id === activeDiagram.id
          ? { ...d, name: 'Production 10K Stack', placements: tpl.placements }
          : d
      ),
      history: [
        {
          id: `hist-${Date.now()}`,
          actor: 'Kecome',
          action: 'loaded production template',
          target: 'Production 10K Stack',
          timestamp: nowLabel(),
        },
        ...landscape.history.slice(0, 49),
      ],
    };
    setUndoStack((u) => [...u.slice(-24), landscape]);
    setRedoStack([]);
    setLandscape(nextState);
    setZoom(0.76);
    setPan({ x: 20, y: -15 });
    setSelectedObjectId(null);
    setSelectedConnectionId(null);
    handleRunSimulation(simScenario, simUsers, nextState);
  };

  const handleApplyAuditFix = (objectId: string, patch: Partial<NodeSimConfig>) => {
    const nextState: LandscapeState = {
      ...landscape,
      objects: landscape.objects.map((o) =>
        o.id === objectId
          ? { ...o, simConfig: { ...(o.simConfig ?? { capacityRps: 900, replicas: 1, baseLatencyMs: 16 }), ...patch } }
          : o
      ),
    };
    setUndoStack((u) => [...u.slice(-24), landscape]);
    setRedoStack([]);
    setLandscape(nextState);
    handleRunSimulation(simScenario, simUsers, nextState);
  };

  const deleteConnection = (connId: string) => {
    commit(
      (s) => ({
        ...s,
        connections: s.connections.filter((c) => c.id !== connId),
      }),
      { action: 'deleted connection', target: connId }
    );
    setSelectedConnectionId(null);
  };

  const handleZoomIntoObject = (objectId: string) => {
    const existing = landscape.diagrams.find((d) => d.parentObjectId === objectId);
    if (existing) {
      navigateTo(existing.id);
      return;
    }
    const obj = landscape.objects.find((o) => o.id === objectId);
    if (!obj || obj.level >= 3) return;
    const newDiag: Diagram = {
      id: `diag-${Date.now()}`,
      name: `${obj.name} — ${obj.level === 1 ? 'Apps' : 'Components'}`,
      level: (obj.level + 1) as 2 | 3,
      domain: 'Default domain',
      parentObjectId: obj.id,
      description: `Drill-down diagram inside ${obj.name}`,
      lastEdited: 'Today',
      placements: [],
      comments: [],
      flows: [],
    };
    commit(
      (s) => ({ ...s, diagrams: [...s.diagrams, newDiag] }),
      { action: 'created child diagram', target: newDiag.name }
    );
    navigateTo(newDiag.id);
  };

  const handleLoadSample = () => {
    commit(
      (s) => ({
        ...s,
        ...SAMPLE_LANDSCAPE_PATCH,
      }),
      { action: 'loaded sample', target: 'Blogwoman C4 Architecture (L1 + L2)' }
    );
    setActiveDiagramId(SAMPLE_LANDSCAPE_PATCH.diagrams[0].id);
    setZoom(0.95);
    setPan({ x: 10, y: 10 });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(landscape, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${landscape.name.toLowerCase()}-landscape.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSvg = () => {
    const placed = activeDiagram.placements
      .map((p) => ({ p, o: landscape.objects.find((obj) => obj.id === p.objectId) }))
      .filter((x): x is { p: typeof activeDiagram.placements[number]; o: ModelObject } => Boolean(x.o));
    const width = 1280;
    const height = 720;
    const rects = placed
      .map(({ p, o }) => {
        const meta = KIND_MAP[o.kind];
        return `<g transform="translate(${p.x},${p.y})">
          <rect width="${p.width}" height="${p.height}" rx="12" fill="#161717" stroke="${meta.border}" stroke-width="2"/>
          <text x="14" y="26" fill="${meta.accent}" font-family="sans-serif" font-size="11" font-weight="700">${meta.label.toUpperCase()}</text>
          <text x="14" y="52" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="600">${o.name}</text>
          <text x="14" y="74" fill="#adb3b3" font-family="sans-serif" font-size="11">${o.technology.join(', ')}</text>
        </g>`;
      })
      .join('\n');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="100%" height="100%" fill="#1f2121"/>
      ${rects}
    </svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDiagram.name.toLowerCase().replace(/\s+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedObject = landscape.objects.find((o) => o.id === selectedObjectId) ?? null;
  const selectedConnection =
    landscape.connections.find((c) => c.id === selectedConnectionId) ?? null;

  const loadUserLandscape = (targetUser: DemoUser | null) => {
    const fresh = readUserLandscape(targetUser);
    setLandscape(fresh);
    setActiveDiagramId(fresh.diagrams[0].id);
    setNavHistory([{ diagramId: fresh.diagrams[0].id }]);
    setNavIdx(0);
    setUndoStack([]);
    setRedoStack([]);
  };

  const handleOpenDemoWorkflow = (wf: DemoWorkflow) => {
    const demoState: LandscapeState = {
      name: wf.title,
      version: 'demo',
      objects: wf.objects,
      connections: wf.connections,
      diagrams: [wf.diagram],
      drafts: [],
      adrs: [],
      teams: [],
      history: [],
      activeDraftId: null,
    };
    setIsDemoMode(true);
    setAiGeneratedArch(null);
    setLandscape(demoState);
    setActiveDiagramId(wf.diagram.id);
    setNavHistory([{ diagramId: wf.diagram.id }]);
    setNavIdx(0);
    setUndoStack([]);
    setRedoStack([]);
    setSelectedObjectId(null);
    setSelectedConnectionId(null);
    setActiveFlowId(null);
    setActiveFlowStepIndex(null);
    setSimResult(null);
    setLibraryOpen(false);
    setZoom(0.76);
    setPan({ x: 20, y: 60 });
    setShowHero(false);
  };

  const handleCreateOwnWorkflow = (targetUser: DemoUser | null = user) => {
    setIsDemoMode(false);
    loadUserLandscape(targetUser);
    setSelectedObjectId(null);
    setSelectedConnectionId(null);
    setActiveFlowId(null);
    setActiveFlowStepIndex(null);
    setSimResult(null);
    setLibraryOpen(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setShowHero(false);
  };

  const handleOpenGeneratedArchitecture = (arch: GeneratedArchitecture) => {
    const allGeneratedDiagrams = [arch.diagram, ...(arch.subDiagrams ?? [])];
    if (!user || isDemoMode) {
      const previewState: LandscapeState = {
        name: arch.title,
        version: 'ai-preview',
        objects: arch.objects,
        connections: arch.connections,
        diagrams: allGeneratedDiagrams,
        drafts: [],
        adrs: [],
        teams: [],
        history: [],
        activeDraftId: null,
      };
      setIsDemoMode(true);
      setLandscape(previewState);
      setActiveDiagramId(arch.diagram.id);
      setNavHistory([{ diagramId: arch.diagram.id }]);
      setNavIdx(0);
      setUndoStack([]);
      setRedoStack([]);
    } else {
      commit(
        (s) => ({
          ...s,
          objects: [...s.objects, ...arch.objects],
          connections: [...s.connections, ...arch.connections],
          diagrams: [...s.diagrams, ...allGeneratedDiagrams],
        }),
        { action: 'generated AI workflow', target: arch.title }
      );
      navigateTo(arch.diagram.id);
    }

    // Keep evaluation 100% manual: never auto-run simulation on open
    setSelectedObjectId(null);
    setSelectedConnectionId(null);
    setActiveFlowId(null);
    setActiveFlowStepIndex(null);
    setSimResult(null);
    setSimLabOpen(false);
    setLibraryOpen(false);
    setAiGeneratedArch(arch);
    setAiModalOpen(false);
    setZoom(0.78);
    setPan({ x: 20, y: 60 });
    setShowHero(false);
  };

  const handleSignOut = () => {
    demoSignOut();
    setUser(null);
    setIsDemoMode(false);
    setAiGeneratedArch(null);
    const empty = createEmptyUserLandscape();
    setLandscape(empty);
    setActiveDiagramId(empty.diagrams[0].id);
    setUndoStack([]);
    setRedoStack([]);
    setShowHero(true);
  };

  if (showHero) {
    return (
      <>
        <HeroPage
          user={user}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((v) => !v)}
          onAuthChange={(loggedInUser, afterAuthGoEditor) => {
            setUser(loggedInUser);
            loadUserLandscape(loggedInUser);
            if (afterAuthGoEditor) {
              handleCreateOwnWorkflow(loggedInUser);
            }
          }}
          onOpenDemoWorkflow={handleOpenDemoWorkflow}
          onCreateOwnWorkflow={() => handleCreateOwnWorkflow(user)}
          onOpenAiHead={() => setAiModalOpen(true)}
          onSignOut={handleSignOut}
        />
        <AiArchitectModal
          open={aiModalOpen}
          activeArchitecture={aiGeneratedArch}
          onClose={() => setAiModalOpen(false)}
          onOpenGenerated={handleOpenGeneratedArchitecture}
        />
      </>
    );
  }

  return (
    <div className="w-screen h-screen bg-[var(--canvas-bg)] text-rock-100 overflow-hidden relative">
      <div className="w-full h-full pt-14 pl-14 relative overflow-hidden">
          <DiagramCanvas
            svgRef={svgRef}
            diagram={activeDiagram}
            allObjects={landscape.objects}
            allConnections={landscape.connections}
            allDiagrams={landscape.diagrams}
            teams={landscape.teams}
            zoom={zoom}
            pan={pan}
            selectedObjectId={selectedObjectId}
            selectedConnectionId={selectedConnectionId}
            filters={filters}
            activeFlowId={activeFlowId}
            activeFlowStepIndex={activeFlowStepIndex}
            commentMode={commentMode}
            onPanChange={setPan}
            onWheelZoom={(deltaY) => {
              setZoom((z) => Math.min(2, Math.max(0.25, Number((z - deltaY * 0.001).toFixed(2)))));
            }}
            onSelectObject={(id) => {
              setSelectedObjectId(id);
              if (id) {
                setSelectedConnectionId(null);
                setLibraryOpen(false);
                setAiChatOpen(false);
              }
            }}
            onSelectConnection={(id) => {
              setSelectedConnectionId(id);
              if (id) {
                setSelectedObjectId(null);
                setLibraryOpen(false);
                setAiChatOpen(false);
              }
            }}
            onMovePlacement={(objectId, x, y) =>
              setLandscape((s) => ({
                ...s,
                diagrams: s.diagrams.map((d) =>
                  d.id === activeDiagram.id
                    ? {
                        ...d,
                        placements: d.placements.map((p) =>
                          p.objectId === objectId ? { ...p, x, y } : p
                        ),
                      }
                    : d
                ),
              }))
            }
            onResizePlacement={(objectId, width, height) =>
              setLandscape((s) => ({
                ...s,
                diagrams: s.diagrams.map((d) =>
                  d.id === activeDiagram.id
                    ? {
                        ...d,
                        placements: d.placements.map((p) =>
                          p.objectId === objectId ? { ...p, width, height } : p
                        ),
                      }
                    : d
                ),
              }))
            }
            onDoubleClickCanvas={(x, y, kind) => addObjectToDiagram(x, y, kind)}
            onCreateConnection={(sourceId, targetId) => {
              const id = `conn-${Date.now()}`;
              commit(
                (s) => ({
                  ...s,
                  connections: [
                    ...s.connections,
                    {
                      id,
                      sourceId,
                      targetId,
                      label: 'Uses',
                      description: '',
                      technology: [],
                      direction: 'one-way',
                      status: 'live',
                      tags: [],
                    },
                  ],
                }),
                { action: 'created connection', target: 'Uses' }
              );
              setSelectedConnectionId(id);
              setSelectedObjectId(null);
            }}
            onFlipConnection={(connId) =>
              commit((s) => ({
                ...s,
                connections: s.connections.map((c) =>
                  c.id === connId ? { ...c, sourceId: c.targetId, targetId: c.sourceId } : c
                ),
              }))
            }
            onDeleteConnection={deleteConnection}
            onDuplicateObject={(objectId) => {
              const orig = landscape.objects.find((o) => o.id === objectId);
              const plc = activeDiagram.placements.find((p) => p.objectId === objectId);
              if (!orig || !plc) return;
              addObjectToDiagram(plc.x + 36, plc.y + 36, orig.kind, `${orig.name} Copy`);
            }}
            onRemoveFromDiagram={removeFromActiveDiagram}
            onZoomIntoObject={handleZoomIntoObject}
            onAddComment={(x, y, text) => {
              commit(
                (s) => ({
                  ...s,
                  diagrams: s.diagrams.map((d) =>
                    d.id === activeDiagram.id
                      ? {
                          ...d,
                          comments: [
                            ...d.comments,
                            {
                              id: `cmt-${Date.now()}`,
                              x,
                              y,
                              author: 'Kecome',
                              text,
                              createdAt: nowLabel(),
                              resolved: false,
                              replies: [],
                            },
                          ],
                        }
                      : d
                  ),
                }),
                { action: 'commented on', target: activeDiagram.name }
              );
              setCommentMode(false);
            }}
            onReplyComment={(commentId, text) =>
              commit((s) => ({
                ...s,
                diagrams: s.diagrams.map((d) =>
                  d.id === activeDiagram.id
                    ? {
                        ...d,
                        comments: d.comments.map((c) =>
                          c.id === commentId
                            ? {
                                ...c,
                                replies: [
                                  ...c.replies,
                                  {
                                    id: `rep-${Date.now()}`,
                                    author: 'Kecome',
                                    text,
                                    createdAt: nowLabel(),
                                  },
                                ],
                              }
                            : c
                        ),
                      }
                    : d
                ),
              }))
            }
            onToggleResolveComment={(commentId) =>
              commit((s) => ({
                ...s,
                diagrams: s.diagrams.map((d) =>
                  d.id === activeDiagram.id
                    ? {
                        ...d,
                        comments: d.comments.map((c) =>
                          c.id === commentId ? { ...c, resolved: !c.resolved } : c
                        ),
                      }
                    : d
                ),
              }))
            }
            onDeleteComment={(commentId) =>
              commit((s) => ({
                ...s,
                diagrams: s.diagrams.map((d) =>
                  d.id === activeDiagram.id
                    ? { ...d, comments: d.comments.filter((c) => c.id !== commentId) }
                    : d
                ),
              }))
            }
            onLoadSample={handleLoadSample}
            onDropSvgNode={(entry, x, y) => handleAddSvgNode(entry, { x, y }, true)}
            invalidEdgeIds={graphValidation.invalidEdgeIds}
            simResult={simResult}
          />

          {/* L1 → L2 → L3 Hierarchy Breadcrumb Bar */}
          {(() => {
            if (!activeDiagram.parentObjectId) return null;
            const chain: Diagram[] = [activeDiagram];
            let cur = activeDiagram;
            let guard = 0;
            while (cur.parentObjectId && guard < 5) {
              guard++;
              const parentDiag = landscape.diagrams.find((d) =>
                d.placements.some((p) => p.objectId === cur.parentObjectId)
              );
              if (!parentDiag) break;
              chain.unshift(parentDiag);
              cur = parentDiag;
            }
            return (
              <div
                data-testid="layer-breadcrumb-bar"
                className="fixed left-[68px] top-[66px] z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rock-925/95 border border-rock-750 shadow-md text-[11px] max-w-[calc(100vw-160px)] overflow-x-auto"
              >
                {chain.map((d, idx) => (
                  <div key={d.id} className="flex items-center gap-1.5 shrink-0">
                    {idx > 0 && <span className="text-rock-500">/</span>}
                    <button
                      type="button"
                      onClick={() => navigateTo(d.id)}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-semibold transition ${
                        idx === chain.length - 1
                          ? 'bg-n8n-400 text-neutral-900'
                          : 'text-rock-200 hover:bg-rock-800 hover:text-rock-0'
                      }`}
                    >
                      <span className="text-[9.5px] font-bold opacity-80">L{d.level}</span>
                      <span className="max-w-[180px] truncate">{d.name}</span>
                    </button>
                  </div>
                ))}
              </div>
            );
          })()}

          <FloatingNav
            diagrams={landscape.diagrams}
            activeDiagram={activeDiagram}
            allObjects={landscape.objects}
            drafts={landscape.drafts}
            activeDraftId={landscape.activeDraftId}
            teams={landscape.teams}
            canGoBack={navIdx > 0}
            canGoForward={navIdx < navHistory.length - 1}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            filters={filters}
            activeFlowId={activeFlowId}
            activeFlowStepIndex={activeFlowStepIndex}
            libraryOpen={libraryOpen}
            allActive={allActive}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((v) => !v)}
            validationErrorCount={graphValidation.errors.length}
            onToggleLibrary={() => {
              setLibraryOpen((v) => {
                if (!v) {
                  setSelectedObjectId(null);
                  setSelectedConnectionId(null);
                }
                return !v;
              });
            }}
            onToggleAllActive={() => handleSetAllSvgStates(allActive ? 'off' : 'active')}
            onOpenDiagramsPopup={() => setDiagramsPopupOpen(true)}
            diagramsPopupOpen={diagramsPopupOpen}
            user={user}
            isDemoMode={isDemoMode}
            onBackToHero={() => setShowHero(true)}
            onSignOut={handleSignOut}
            onOpenAiHead={() => setAiModalOpen(true)}
            hasAiGuide={Boolean(
              aiGeneratedArch &&
                (activeDiagram.id === aiGeneratedArch.diagram.id ||
                  aiGeneratedArch.subDiagrams?.some((d) => d.id === activeDiagram.id))
            )}
            aiChatOpen={aiChatOpen}
            onToggleAiChat={() => {
              setAiChatOpen((prev) => {
                const next = !prev;
                if (next) {
                  setSelectedObjectId(null);
                  setSelectedConnectionId(null);
                  setLibraryOpen(false);
                  setDocsOpen(false);
                  setNoteOpen(false);
                  setSimLabOpen(false);
                }
                return next;
              });
            }}
            onBack={() => {
              if (navIdx <= 0) return;
              const prev = navHistory[navIdx - 1];
              setNavIdx(navIdx - 1);
              setActiveDiagramId(prev.diagramId);
            }}
            onForward={() => {
              if (navIdx >= navHistory.length - 1) return;
              const next = navHistory[navIdx + 1];
              setNavIdx(navIdx + 1);
              setActiveDiagramId(next.diagramId);
            }}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onSelectDiagram={(id) => navigateTo(id)}
            onCreateDiagram={(name, level) => {
              const newDiag: Diagram = {
                id: `diag-${Date.now()}`,
                name,
                level,
                domain: 'Default domain',
                description: '',
                lastEdited: 'Today',
                placements: [],
                comments: [],
                flows: [],
              };
              commit(
                (s) => ({ ...s, diagrams: [...s.diagrams, newDiag] }),
                { action: 'created diagram', target: name }
              );
              navigateTo(newDiag.id);
            }}
            onUpdateDiagramMeta={(patch) =>
              commit((s) => ({
                ...s,
                diagrams: s.diagrams.map((d) =>
                  d.id === activeDiagram.id ? { ...d, ...patch } : d
                ),
              }))
            }
            onSelectDraft={(id) =>
              setLandscape((s) => ({ ...s, activeDraftId: id }))
            }
            onCreateDraft={(name) =>
              commit(
                (s) => {
                  const id = `draft-${Date.now()}`;
                  return {
                    ...s,
                    activeDraftId: id,
                    drafts: [
                      {
                        id,
                        name,
                        status: 'open',
                        author: 'Kecome',
                        createdAt: 'Today',
                        description: '',
                      },
                      ...s.drafts,
                    ],
                  };
                },
                { action: 'created draft', target: name }
              )
            }
            onFiltersChange={setFilters}
            onSelectFlow={setActiveFlowId}
            onFlowStepChange={setActiveFlowStepIndex}
            onCreateFlow={(name) =>
              commit(
                (s) => ({
                  ...s,
                  diagrams: s.diagrams.map((d) =>
                    d.id === activeDiagram.id
                      ? {
                          ...d,
                          flows: [
                            ...d.flows,
                            {
                              id: `flow-${Date.now()}`,
                              name,
                              description: '',
                              steps: [],
                            },
                          ],
                        }
                      : d
                  ),
                }),
                { action: 'created flow', target: name }
              )
            }
            onOpenSearchModal={() => setSearchModalOpen(true)}
            onOpenShare={() => setShareModalOpen(true)}
            onOpenExport={() => setExportModalOpen(true)}
            onOpenShortcuts={() => setShortcutsModalOpen(true)}
            onOpenMcp={() => setMcpModalOpen(true)}
            onLoadSample={handleLoadSample}
          />

          <BottomToolbar
            zoom={zoom}
            commentMode={commentMode}
            onZoomIn={() => {
              setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(2))));
            }}
            onZoomOut={() => {
              setZoom((z) => Math.max(0.25, Number((z - 0.1).toFixed(2))));
            }}
            onZoomReset={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            onAddObject={(kind) =>
              addObjectToDiagram(500 + activeDiagram.placements.length * 26, 290, kind)
            }
            onOpenPrompt={() => setPromptModalOpen(true)}
            onToggleCommentMode={() => setCommentMode((v) => !v)}
            libraryOpen={libraryOpen}
            onToggleLibrary={() => {
              setLibraryOpen((v) => {
                if (!v) {
                  setSelectedObjectId(null);
                  setSelectedConnectionId(null);
                }
                return !v;
              });
            }}
            validationErrorCount={graphValidation.errors.length}
            onExecuteWorkflow={() => handleRunSimulation()}
            simLabOpen={simLabOpen}
          />

          <ComponentLibraryDrawer
            open={libraryOpen}
            onClose={() => setLibraryOpen(false)}
            onAddNode={handleAddSvgNode}
            onSetAllStates={handleSetAllSvgStates}
            validationErrors={graphValidation.errors}
            svgNodeCount={activeDiagram.placements.filter((p) =>
              landscape.objects.some((o) => o.id === p.objectId && o.svgSlug)
            ).length}
          />

          {selectedObject || selectedConnection ? (
            <ObjectInspector
              allObjects={landscape.objects}
              allConnections={landscape.connections}
              allDiagrams={landscape.diagrams}
              teams={landscape.teams}
              selectedObject={selectedObject}
              selectedConnection={selectedConnection}
              onClose={() => {
                setSelectedObjectId(null);
                setSelectedConnectionId(null);
              }}
              onUpdateObject={(id, patch) => {
                commit((s) => ({
                  ...s,
                  objects: s.objects.map((o) => (o.id === id ? { ...o, ...patch } : o)),
                }));
              }}
              onDeleteObject={deleteModelObject}
              onUpdateConnection={(id, patch) =>
                commit((s) => ({
                  ...s,
                  connections: s.connections.map((c) => (c.id === id ? { ...c, ...patch } : c)),
                }))
              }
              onFlipConnection={(id) =>
                commit((s) => ({
                  ...s,
                  connections: s.connections.map((c) =>
                    c.id === id ? { ...c, sourceId: c.targetId, targetId: c.sourceId } : c
                  ),
                }))
              }
              onDeleteConnection={deleteConnection}
              onOpenDiagram={(id) => navigateTo(id)}
              onZoomIntoObject={handleZoomIntoObject}
              onOpenDocs={(slug) => {
                setDocsInitialSlug(slug);
                setDocsOpen(true);
              }}
            />
          ) : null}

          <ToolDocsDrawer
            open={docsOpen}
            initialSlug={docsInitialSlug}
            onOpen={() => {
              setAiChatOpen(false);
              setDocsInitialSlug(selectedObject?.svgSlug ?? null);
              setDocsOpen(true);
            }}
            onClose={() => setDocsOpen(false)}
          />

          <AiChatDrawer
            open={aiChatOpen}
            scopeId={user?.id ?? 'guest'}
            activeDiagram={activeDiagram}
            allObjects={landscape.objects}
            allConnections={landscape.connections}
            simResult={simResult}
            onClose={() => setAiChatOpen(false)}
          />

          <WhiteboardNoteDrawer
            open={noteOpen}
            onOpen={() => {
              setLibraryOpen(false);
              setSimLabOpen(false);
              setAiChatOpen(false);
              setSelectedObjectId(null);
              setSelectedConnectionId(null);
              setNoteOpen(true);
            }}
            onClose={() => setNoteOpen(false)}
          />

          <SimulationLabDrawer
            open={simLabOpen}
            scenarioId={simScenario}
            totalUsers={simUsers}
            requestProfile={simProfile}
            allObjects={landscape.objects}
            validationErrors={graphValidation.errors}
            result={simResult}
            onClose={() => setSimLabOpen(false)}
            onScenarioChange={setSimScenario}
            onUsersChange={setSimUsers}
            onRequestProfileChange={setSimProfile}
            onRunTest={(sc, users, prof) => handleRunSimulation(sc, users, undefined, prof)}
            onLoadProdTemplate={handleLoadProdTemplate}
            onSelectNode={(id) => {
              setSelectedObjectId(id);
              setSelectedConnectionId(null);
              setLibraryOpen(false);
            }}
            onSelectEdge={(edgeId) => {
              setSelectedConnectionId(edgeId);
              setSelectedObjectId(null);
              setLibraryOpen(false);
            }}
            onApplyFix={handleApplyAuditFix}
          />
        </div>

      <DiagramsPopup
        open={diagramsPopupOpen}
        diagrams={landscape.diagrams}
        activeDiagramId={activeDiagram.id}
        objects={landscape.objects}
        connections={landscape.connections}
        onClose={() => setDiagramsPopupOpen(false)}
        onOpenDiagram={(id, flowId) => navigateTo(id, flowId)}
        onCreateDiagram={(name) => {
          const newDiag: Diagram = {
            id: `diag-${Date.now()}`,
            name,
            level: 1,
            domain: 'Default domain',
            description: '',
            lastEdited: 'Today',
            placements: [],
            comments: [],
            flows: [],
          };
          commit(
            (s) => ({ ...s, diagrams: [...s.diagrams, newDiag] }),
            { action: 'created diagram', target: name }
          );
          navigateTo(newDiag.id);
        }}
        onTogglePinDiagram={(id) =>
          commit((s) => ({
            ...s,
            diagrams: s.diagrams.map((d) => (d.id === id ? { ...d, pinned: !d.pinned } : d)),
          }))
        }
        onDeleteDiagram={(id) => {
          const remaining = landscape.diagrams.filter((d) => d.id !== id);
          if (remaining.length === 0) return;
          const nextActive = activeDiagramId === id ? remaining[0].id : activeDiagramId;
          commit(
            (s) => ({ ...s, diagrams: s.diagrams.filter((d) => d.id !== id) }),
            { action: 'deleted diagram', target: landscape.diagrams.find((d) => d.id === id)?.name ?? id }
          );
          setActiveDiagramId(nextActive);
        }}
      />

      <SearchModal
        open={searchModalOpen}
        landscape={landscape}
        onClose={() => setSearchModalOpen(false)}
        onOpenDiagram={(id) => navigateTo(id)}
        onSelectObject={(obj) => {
          const diag = landscape.diagrams.find((d) =>
            d.placements.some((p) => p.objectId === obj.id)
          );
          if (diag) navigateTo(diag.id);
          setSelectedObjectId(obj.id);
        }}
      />

      <PromptModal
        open={promptModalOpen}
        onClose={() => setPromptModalOpen(false)}
        onSubmit={(text) =>
          addObjectToDiagram(
            260 + (activeDiagram.placements.length % 3) * 260,
            240 + Math.floor(activeDiagram.placements.length / 3) * 160,
            'system',
            text.slice(0, 32)
          )
        }
        onLoadSample={handleLoadSample}
      />

      <ShareModal
        open={shareModalOpen}
        diagram={activeDiagram}
        onClose={() => setShareModalOpen(false)}
      />

      <ExportModal
        open={exportModalOpen}
        diagram={activeDiagram}
        onClose={() => setExportModalOpen(false)}
        onExportJson={handleExportJson}
        onExportSvg={handleExportSvg}
      />

      <ShortcutsModal
        open={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />

      <McpModal
        open={mcpModalOpen}
        onClose={() => setMcpModalOpen(false)}
      />

      <AiArchitectModal
        open={aiModalOpen}
        activeArchitecture={aiGeneratedArch}
        onClose={() => setAiModalOpen(false)}
        onOpenGenerated={handleOpenGeneratedArchitecture}
      />
    </div>
  );
}

export default App;
