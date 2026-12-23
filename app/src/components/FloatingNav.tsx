import React, { useState } from 'react';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react';
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  GitBranch,
  HelpCircle,
  Layers,
  MessageCircle,
  MessageSquare,
  LogOut,
  Moon,
  Plus,
  Redo2,
  Search,
  Share2,
  Shuffle,
  Sparkles,
  Sun,
  Terminal,
  Undo2,
  X,
} from 'lucide-react';
import type { DemoUser } from '../data/auth';
import {
  ActiveFilters,
  Diagram,
  DiagramFlow,
  DraftRecord,
  ModelObject,
  ObjectStatus,
  TeamRecord,
} from '../types';

interface FloatingNavProps {
  diagrams: Diagram[];
  activeDiagram: Diagram;
  allObjects: ModelObject[];
  drafts: DraftRecord[];
  activeDraftId: string | null;
  teams: TeamRecord[];
  canGoBack: boolean;
  canGoForward: boolean;
  canUndo: boolean;
  canRedo: boolean;
  filters: ActiveFilters;
  activeFlowId: string | null;
  activeFlowStepIndex: number | null;
  libraryOpen?: boolean;
  allActive?: boolean;
  darkMode?: boolean;
  validationErrorCount?: number;
  onToggleLibrary?: () => void;
  onToggleAllActive?: () => void;
  onToggleDarkMode?: () => void;
  onOpenDiagramsPopup: () => void;
  diagramsPopupOpen?: boolean;
  user?: DemoUser | null;
  isDemoMode?: boolean;
  onBackToHero?: () => void;
  onSignOut?: () => void;
  onOpenAiHead?: () => void;
  hasAiGuide?: boolean;
  onToggleAiChat?: () => void;
  aiChatOpen?: boolean;
  onBack: () => void;
  onForward: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSelectDiagram: (id: string) => void;
  onCreateDiagram: (name: string, level: 1 | 2 | 3) => void;
  onUpdateDiagramMeta: (patch: Partial<Pick<Diagram, 'name' | 'description'>>) => void;
  onSelectDraft: (id: string | null) => void;
  onCreateDraft: (name: string) => void;
  onFiltersChange: (f: ActiveFilters) => void;
  onSelectFlow: (flowId: string | null) => void;
  onFlowStepChange: (idx: number | null) => void;
  onCreateFlow: (name: string) => void;
  onOpenSearchModal: () => void;
  onOpenShare: () => void;
  onOpenExport: () => void;
  onOpenShortcuts: () => void;
  onOpenMcp: () => void;
  onLoadSample: () => void;
}

const N8nLogoMark: React.FC = () => (
  <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-label="Workflow Studio">
    <circle cx="5.5" cy="14" r="2.6" stroke="#b8cc00" strokeWidth="2" />
    <circle cx="14" cy="7.5" r="2.6" stroke="#b8cc00" strokeWidth="2" />
    <circle cx="14" cy="20.5" r="2.6" stroke="#b8cc00" strokeWidth="2" />
    <circle cx="22.5" cy="14" r="2.6" stroke="#b8cc00" strokeWidth="2" />
    <path
      d="M8.1 12.8L11.4 9.1M8.1 15.2L11.4 18.9M16.6 9.1L19.9 12.8M16.6 18.9L19.9 15.2"
      stroke="#b8cc00"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </svg>
);

export const FloatingNav: React.FC<FloatingNavProps> = ({
  diagrams,
  activeDiagram,
  allObjects,
  drafts,
  activeDraftId,
  teams,
  canGoBack,
  canGoForward,
  canUndo,
  canRedo,
  filters,
  activeFlowId,
  activeFlowStepIndex,
  libraryOpen = false,
  darkMode = false,
  onToggleLibrary,
  onToggleDarkMode,
  onOpenDiagramsPopup,
  diagramsPopupOpen = false,
  user = null,
  isDemoMode = false,
  onBackToHero,
  onSignOut,
  onOpenAiHead,
  hasAiGuide = false,
  onToggleAiChat,
  aiChatOpen = false,
  onBack,
  onForward,
  onUndo,
  onRedo,
  onSelectDiagram,
  onCreateDiagram,
  onUpdateDiagramMeta,
  onSelectDraft,
  onCreateDraft,
  onFiltersChange,
  onSelectFlow,
  onFlowStepChange,
  onCreateFlow,
  onOpenSearchModal,
  onOpenShare,
  onOpenExport,
  onOpenShortcuts,
  onOpenMcp,
  onLoadSample,
}) => {
  const [openMenu, setOpenMenu] = useState<
    null | 'diagrams' | 'current' | 'drafts' | 'flows' | 'filter' | 'help' | 'user'
  >(null);
  const [newDiagName, setNewDiagName] = useState('');
  const [newDraftName, setNewDraftName] = useState('');
  const [newFlowName, setNewFlowName] = useState('');

  const toggle = (m: typeof openMenu) => setOpenMenu((cur) => (cur === m ? null : m));

  const allTags = Array.from(new Set(allObjects.flatMap((o) => o.tags)));
  const allTechs = Array.from(new Set(allObjects.flatMap((o) => o.technology)));
  const activeFilterCount =
    (filters.query ? 1 : 0) +
    filters.tags.length +
    filters.technologies.length +
    filters.statuses.length +
    filters.teamIds.length;

  const toggleArr = <T,>(arr: T[], val: T) =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const activeFlow = activeFlowId
    ? activeDiagram.flows.find((f) => f.id === activeFlowId) ?? null
    : null;

  const activeDraft = activeDraftId ? drafts.find((d) => d.id === activeDraftId) : null;

  return (
    <>
      {/* n8n-style Left Slim Icon Rail */}
      <aside
        data-testid="n8n-left-rail"
        className="fixed left-0 top-0 bottom-0 w-14 z-40 bg-rock-925 border-r border-rock-750 flex flex-col items-center py-3 justify-between"
      >
        <div className="flex flex-col items-center gap-2 w-full px-2">
          <button
            type="button"
            onClick={onBackToHero ?? onOpenDiagramsPopup}
            className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-rock-800 transition mb-1"
            title="Back to Home & Showcase Workflows"
          >
            <N8nLogoMark />
          </button>

          <div className="w-6 border-t border-rock-750/80 mb-1" />

          {onToggleLibrary && (
            <button
              type="button"
              onClick={onToggleLibrary}
              className={`h-9 w-9 rounded-lg flex items-center justify-center transition ${
                libraryOpen
                  ? 'bg-n8n-400/20 text-n8n-300'
                  : 'text-rock-300 hover:bg-rock-800 hover:text-rock-0'
              }`}
              title="Nodes Library (242 SVGs)"
            >
              <Boxes className="w-[18px] h-[18px]" />
            </button>
          )}

          <button
            type="button"
            onClick={() => toggle('flows')}
            className={`h-9 w-9 rounded-lg flex items-center justify-center transition ${
              activeFlow || openMenu === 'flows'
                ? 'bg-n8n-400/20 text-n8n-300'
                : 'text-rock-300 hover:bg-rock-800 hover:text-rock-0'
            }`}
            title="Execution Flows"
          >
            <Shuffle className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            data-testid="search-bar-button"
            onClick={onOpenSearchModal}
            className="h-9 w-9 rounded-lg flex items-center justify-center text-rock-300 hover:bg-rock-800 hover:text-rock-0 transition"
            title="Search (Ctrl+K)"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            data-testid="editor-navbar-diagrams-rail"
            onClick={onOpenDiagramsPopup}
            className={`h-9 w-9 rounded-lg flex items-center justify-center transition ${
              diagramsPopupOpen
                ? 'bg-n8n-400/20 text-n8n-300'
                : 'text-rock-300 hover:bg-rock-800 hover:text-rock-0'
            }`}
            title="Diagrams (Main L1 Projects)"
          >
            <Layers className="w-[18px] h-[18px]" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-2 w-full px-2">
          <button
            type="button"
            onClick={onOpenMcp}
            className="h-9 w-9 rounded-lg flex items-center justify-center text-rock-400 hover:bg-rock-800 hover:text-rock-0 transition"
            title="Connect AI (MCP)"
          >
            <Terminal className="w-[17px] h-[17px]" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('help')}
              className="h-9 w-9 rounded-lg flex items-center justify-center text-rock-400 hover:bg-rock-800 hover:text-rock-0 transition"
              title="Help & Shortcuts"
            >
              <HelpCircle className="w-[18px] h-[18px]" />
            </button>
            {openMenu === 'help' && (
              <div className="fixed left-16 bottom-12 w-56 rounded-lg border border-rock-700 bg-rock-925 shadow-2xl py-1.5 z-50 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onOpenMcp();
                    setOpenMenu(null);
                  }}
                  className="w-full px-3 py-2 text-left text-n8n-300 hover:bg-rock-800"
                >
                  Connect AI (MCP)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenShortcuts();
                    setOpenMenu(null);
                  }}
                  className="w-full px-3 py-2 text-left text-rock-200 hover:bg-rock-800"
                >
                  Keyboard shortcuts
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLoadSample();
                    setOpenMenu(null);
                  }}
                  className="w-full px-3 py-2 text-left text-emerald-400 hover:bg-rock-800"
                >
                  Load sample architecture
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('user')}
              className="h-8 w-8 rounded-full bg-n8n-400 text-xs font-bold text-neutral-900 flex items-center justify-center hover:ring-2 hover:ring-n8n-400/60 transition"
              title={user ? user.name : 'Guest (Demo)'}
            >
              {user ? user.name.slice(0, 1).toUpperCase() : 'G'}
            </button>
            {openMenu === 'user' && (
              <div className="fixed left-16 bottom-3 w-56 rounded-xl border border-rock-700 bg-rock-925 shadow-2xl p-3 z-50 text-xs space-y-2.5">
                <div>
                  <div className="font-semibold text-rock-0 truncate">
                    {user ? user.name : 'Guest Explorer'}
                  </div>
                  <div className="text-rock-400 text-[11px] truncate">
                    {user ? user.email : 'Viewing demo workflow'}
                  </div>
                </div>
                {onBackToHero && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onBackToHero();
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-rock-750 hover:bg-rock-800 text-rock-100 text-left font-medium transition"
                  >
                    ← Home &amp; Showcase
                  </button>
                )}
                {user && onSignOut ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onSignOut();
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-600 dark:text-red-400 flex items-center gap-1.5 font-semibold transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                ) : (
                  onBackToHero && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onBackToHero();
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 font-bold text-center transition"
                    >
                      Log in to Create
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* n8n-style Full-Width Top Editor Header */}
      <header className="fixed left-14 right-0 top-0 h-14 z-30 bg-rock-925 border-b border-rock-750 px-3 flex items-center justify-between gap-3">
        {/* Left: Navigation, Workflow Name, Drafts, Undo/Redo */}
        <div className="flex items-center gap-1.5 min-w-0">
          {isDemoMode && onBackToHero && (
            <button
              type="button"
              onClick={onBackToHero}
              className="h-7 px-2.5 rounded-md bg-n8n-400/20 border border-n8n-600/45 dark:border-n8n-400/40 text-n8n-300 text-[11px] font-bold hover:bg-n8n-400/30 transition shrink-0"
              title="Return to Hero Page & Demo Workflows"
            >
              ← Demos
            </button>
          )}
          <div className="flex items-center">
            <button
              type="button"
              data-testid="editor-navbar-back"
              disabled={!canGoBack}
              onClick={onBack}
              className={`h-7 w-7 rounded-md flex items-center justify-center transition ${
                canGoBack
                  ? 'text-rock-300 hover:bg-rock-800 hover:text-rock-0'
                  : 'text-rock-600 cursor-not-allowed'
              }`}
              title="Back"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="editor-navbar-forward"
              disabled={!canGoForward}
              onClick={onForward}
              className={`h-7 w-7 rounded-md flex items-center justify-center transition ${
                canGoForward
                  ? 'text-rock-300 hover:bg-rock-800 hover:text-rock-0'
                  : 'text-rock-600 cursor-not-allowed'
              }`}
              title="Forward"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-5 mx-1 border-r border-rock-750" />

          {/* Current Workflow Title */}
          <div className="relative min-w-0">
            <button
              type="button"
              data-testid="editor-navbar-current-diagram"
              onClick={() => toggle('current')}
              className="h-8 px-2 rounded-md text-sm font-semibold text-rock-0 hover:bg-rock-800 transition flex items-center gap-1.5 max-w-[260px]"
              title="Rename or edit workflow metadata"
            >
              <span className="truncate">{activeDiagram.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-rock-400 shrink-0" />
            </button>
            {openMenu === 'current' && (
              <div className="absolute left-0 top-10 w-72 rounded-lg border border-rock-700 bg-rock-925 shadow-2xl p-3 z-50 space-y-2.5">
                <div className="text-[11px] font-semibold text-n8n-400">
                  Level {activeDiagram.level} ·{' '}
                  {activeDiagram.level === 1
                    ? 'Context Workflow'
                    : activeDiagram.level === 2
                    ? 'Service Workflow'
                    : 'Component Workflow'}
                </div>
                <div>
                  <label className="text-[11px] text-rock-400 block mb-1">Workflow name</label>
                  <input
                    value={activeDiagram.name}
                    onChange={(e) => onUpdateDiagramMeta({ name: e.target.value })}
                    className="w-full rounded-md bg-rock-950 border border-rock-700 px-2.5 py-1.5 text-xs text-rock-0 focus:outline-none focus:border-n8n-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-rock-400 block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={activeDiagram.description}
                    onChange={(e) => onUpdateDiagramMeta({ description: e.target.value })}
                    placeholder="Describe this workflow..."
                    className="w-full rounded-md bg-rock-950 border border-rock-700 px-2.5 py-1.5 text-xs text-rock-100 placeholder:text-rock-500 focus:outline-none focus:border-n8n-400"
                  />
                </div>
                <div className="pt-1.5 border-t border-rock-750 flex items-center justify-between text-[11px] text-rock-400">
                  <span>{activeDiagram.domain}</span>
                  <span>{activeDiagram.lastEdited}</span>
                </div>
              </div>
            )}
          </div>

          {/* Drafts Tag Pill */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              data-testid="drafts-menu"
              onClick={() => toggle('drafts')}
              className={`h-7 px-2.5 rounded-md border text-[11px] font-medium flex items-center gap-1.5 transition ${
                activeDraft
                  ? 'bg-n8n-400/15 border-n8n-400/50 text-n8n-300'
                  : 'bg-rock-800 border-rock-700 hover:bg-rock-750 text-rock-200'
              }`}
            >
              <GitBranch className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[100px]">{activeDraft ? activeDraft.name : 'Drafts'}</span>
              <ChevronDown className="w-3 h-3 text-rock-400 shrink-0" />
            </button>
            {openMenu === 'drafts' && (
              <div className="absolute left-0 top-9 w-64 rounded-lg border border-rock-700 bg-rock-925 shadow-2xl p-2.5 z-50 space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onSelectDraft(null);
                    setOpenMenu(null);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded text-left ${
                    !activeDraftId ? 'bg-rock-800 text-rock-0 font-medium' : 'text-rock-300 hover:bg-rock-800/60'
                  }`}
                >
                  Live version (latest)
                </button>
                {drafts.map((dr) => (
                  <button
                    key={dr.id}
                    type="button"
                    onClick={() => {
                      onSelectDraft(dr.id);
                      setOpenMenu(null);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded text-left flex items-center justify-between ${
                      activeDraftId === dr.id
                        ? 'bg-n8n-400/15 text-n8n-300'
                        : 'text-rock-200 hover:bg-rock-800/60'
                    }`}
                  >
                    <span className="truncate">{dr.name}</span>
                    <span className="text-[10px] uppercase text-rock-400">{dr.status}</span>
                  </button>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newDraftName.trim()) return;
                    onCreateDraft(newDraftName.trim());
                    setNewDraftName('');
                    setOpenMenu(null);
                  }}
                  className="pt-2 border-t border-rock-750 flex gap-1.5"
                >
                  <input
                    value={newDraftName}
                    onChange={(e) => setNewDraftName(e.target.value)}
                    placeholder="New draft..."
                    className="flex-1 rounded bg-rock-950 border border-rock-700 px-2 py-1 text-xs text-rock-100 focus:outline-none focus:border-n8n-400"
                  />
                  <button
                    type="submit"
                    className="px-2 py-1 rounded bg-rock-800 hover:bg-rock-700 text-xs"
                  >
                    +
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="h-5 mx-1 border-r border-rock-750 hidden md:block" />

          {/* Undo / Redo */}
          <div className="hidden md:flex items-center">
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              className={`h-7 w-7 rounded-md flex items-center justify-center transition ${
                canUndo ? 'text-rock-300 hover:bg-rock-800 hover:text-rock-0' : 'text-rock-600 cursor-not-allowed'
              }`}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              className={`h-7 w-7 rounded-md flex items-center justify-center transition ${
                canRedo ? 'text-rock-300 hover:bg-rock-800 hover:text-rock-0' : 'text-rock-600 cursor-not-allowed'
              }`}
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Center: n8n-style Segmented Pill Switcher (Editor / Workflows / Flows / Filter) */}
        <div
          data-testid="diagram-action-bar"
          className="hidden lg:flex items-center gap-0.5 p-1 rounded-lg bg-rock-800 border border-rock-750"
        >
          <span className="h-7 px-3 rounded-md bg-rock-925 shadow-sm flex items-center text-xs font-semibold text-rock-0">
            Editor
          </span>

          {/* Workflows Dropdown */}
          <div className="relative flex items-center">
            <button
              type="button"
              data-testid="editor-navbar-diagrams"
              onClick={() => toggle('diagrams')}
              className="h-7 px-2.5 rounded-md text-xs font-medium text-rock-300 hover:bg-white/70 hover:text-rock-0 flex items-center gap-1 transition"
            >
              <span>Workflows</span>
              <ChevronDown className="w-3 h-3 text-rock-400" />
            </button>
            {openMenu === 'diagrams' && (
              <div className="absolute left-0 top-12 w-72 rounded-lg border border-rock-700 bg-rock-925 shadow-2xl p-2.5 z-50 space-y-2">
                <div>
                  <div className="px-2 py-0.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-rock-400">
                    <span>Main Projects (L1)</span>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onOpenDiagramsPopup();
                      }}
                      className="text-n8n-300 hover:underline normal-case font-semibold"
                    >
                      View all details →
                    </button>
                  </div>
                  {(() => {
                    const l1Group = diagrams.filter((d) => d.level === 1 && !d.parentObjectId);
                    return l1Group.length === 0 ? (
                      <div className="px-2 py-1 text-[11px] text-rock-600">No L1 projects</div>
                    ) : (
                      l1Group.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            onSelectDiagram(d.id);
                            setOpenMenu(null);
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-md text-left text-xs flex items-center justify-between transition ${
                            d.id === activeDiagram.id
                              ? 'bg-n8n-400/15 text-n8n-300 font-medium'
                              : 'text-rock-200 hover:bg-rock-800'
                          }`}
                        >
                          <span className="truncate">{d.name}</span>
                          <span className="text-[10px] text-rock-400">{d.placements.length}</span>
                        </button>
                      ))
                    );
                  })()}
                  <div className="px-2 pt-1 text-[10px] text-rock-500">
                    Access nested L2/L3 workflows via nodes on canvas.
                  </div>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newDiagName.trim()) return;
                    onCreateDiagram(newDiagName.trim(), 1);
                    setNewDiagName('');
                    setOpenMenu(null);
                  }}
                  className="pt-2 border-t border-rock-750 flex gap-1.5"
                >
                  <input
                    value={newDiagName}
                    onChange={(e) => setNewDiagName(e.target.value)}
                    placeholder="New L1 project..."
                    className="flex-1 rounded-md bg-rock-950 border border-rock-700 px-2 py-1 text-xs text-rock-100 placeholder:text-rock-500 focus:outline-none focus:border-n8n-400"
                  />
                  <button
                    type="submit"
                    className="px-2 py-1 rounded-md bg-n8n-400 hover:bg-n8n-500 text-xs text-neutral-900 font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Flows Dropdown */}
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => toggle('flows')}
              className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition ${
                activeFlow
                  ? 'bg-white shadow-sm text-n8n-300'
                  : 'text-rock-300 hover:bg-white/70 hover:text-rock-0'
              }`}
            >
              <span className="truncate max-w-[120px]">{activeFlow ? activeFlow.name : 'Flows'}</span>
              <ChevronDown className="w-3 h-3 text-rock-400 shrink-0" />
            </button>
            {openMenu === 'flows' && (
              <div className="absolute left-0 top-12 w-64 rounded-lg border border-rock-700 bg-rock-925 shadow-2xl p-2 z-50 space-y-1.5">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-rock-400">
                  Execution Flows
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectFlow(null);
                    onFlowStepChange(null);
                    setOpenMenu(null);
                  }}
                  className={`w-full px-2 py-1.5 rounded text-left text-xs ${
                    !activeFlowId ? 'bg-rock-800 text-rock-0' : 'text-rock-300 hover:bg-rock-800/60'
                  }`}
                >
                  Show all connections
                </button>
                {activeDiagram.flows.map((flow: DiagramFlow) => (
                  <button
                    key={flow.id}
                    type="button"
                    onClick={() => {
                      onSelectFlow(flow.id);
                      onFlowStepChange(flow.steps.length > 0 ? 0 : null);
                      setOpenMenu(null);
                    }}
                    className={`w-full px-2 py-1.5 rounded text-left text-xs flex items-center justify-between ${
                      activeFlowId === flow.id
                        ? 'bg-n8n-400/15 text-n8n-300 font-medium'
                        : 'text-rock-200 hover:bg-rock-800/60'
                    }`}
                  >
                    <span className="truncate">{flow.name}</span>
                    <span className="text-[10px] text-rock-400">{flow.steps.length} steps</span>
                  </button>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newFlowName.trim()) return;
                    onCreateFlow(newFlowName.trim());
                    setNewFlowName('');
                    setOpenMenu(null);
                  }}
                  className="pt-1.5 border-t border-rock-750 flex gap-1.5"
                >
                  <input
                    value={newFlowName}
                    onChange={(e) => setNewFlowName(e.target.value)}
                    placeholder="New flow..."
                    className="flex-1 rounded bg-rock-950 border border-rock-700 px-2 py-1 text-xs text-rock-100 focus:outline-none focus:border-n8n-400"
                  />
                  <button type="submit" className="px-2 py-1 rounded bg-rock-800 hover:bg-rock-700 text-xs">
                    +
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Filter Dropdown */}
          <div className="relative flex items-center">
            <button
              type="button"
              data-testid="diagram-overlay-filter"
              onClick={() => toggle('filter')}
              className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition ${
                activeFilterCount > 0
                  ? 'bg-white shadow-sm text-n8n-300'
                  : 'text-rock-300 hover:bg-white/70 hover:text-rock-0'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              {activeFilterCount > 0 && (
                <X
                  className="w-3 h-3 ml-0.5 hover:text-rock-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFiltersChange({
                      query: '',
                      tags: [],
                      technologies: [],
                      statuses: [],
                      teamIds: [],
                    });
                  }}
                />
              )}
            </button>
            {openMenu === 'filter' && (
              <div className="absolute left-0 top-12 w-72 rounded-xl border border-rock-700 bg-rock-925 shadow-2xl p-3 z-50 space-y-3 text-xs">
                <input
                  autoFocus
                  value={filters.query}
                  onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
                  placeholder="Filter nodes..."
                  className="w-full rounded-md bg-rock-950 border border-rock-700 px-2.5 py-1.5 text-rock-100 focus:outline-none focus:border-n8n-400"
                />

                <div>
                  <div className="text-[10px] uppercase tracking-wider text-rock-400 mb-1.5">Status</div>
                  <div className="flex flex-wrap gap-1">
                    {(['live', 'future', 'deprecated', 'removed'] as ObjectStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          onFiltersChange({ ...filters, statuses: toggleArr(filters.statuses, st) })
                        }
                        className={`px-2 py-0.5 rounded capitalize border text-[11px] ${
                          filters.statuses.includes(st)
                            ? 'bg-n8n-400/20 border-n8n-400 text-n8n-300'
                            : 'bg-rock-950 border-rock-700 text-rock-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {allTags.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-rock-400 mb-1.5">Tags</div>
                    <div className="flex flex-wrap gap-1">
                      {allTags.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() =>
                            onFiltersChange({ ...filters, tags: toggleArr(filters.tags, t) })
                          }
                          className={`px-2 py-0.5 rounded border text-[11px] ${
                            filters.tags.includes(t)
                              ? 'bg-n8n-400/20 border-n8n-400 text-n8n-300'
                              : 'bg-rock-950 border-rock-700 text-rock-300'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {allTechs.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-rock-400 mb-1.5">
                      Technology
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {allTechs.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() =>
                            onFiltersChange({
                              ...filters,
                              technologies: toggleArr(filters.technologies, t),
                            })
                          }
                          className={`px-2 py-0.5 rounded border text-[11px] ${
                            filters.technologies.includes(t)
                              ? 'bg-n8n-400/20 border-n8n-400 text-n8n-300'
                              : 'bg-rock-950 border-rock-700 text-rock-300'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {teams.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-rock-400 mb-1.5">Teams</div>
                    <div className="flex flex-wrap gap-1">
                      {teams.map((tm) => (
                        <button
                          key={tm.id}
                          type="button"
                          onClick={() =>
                            onFiltersChange({ ...filters, teamIds: toggleArr(filters.teamIds, tm.id) })
                          }
                          className={`px-2 py-0.5 rounded border text-[11px] ${
                            filters.teamIds.includes(tm.id)
                              ? 'bg-n8n-400/20 border-n8n-400 text-n8n-300'
                              : 'bg-rock-950 border-rock-700 text-rock-300'
                          }`}
                        >
                          {tm.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: AI Head, Theme Toggle, Comments, Share, Export/Save */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenAiHead && (
            <button
              type="button"
              data-testid="appbar-ai-head"
              onClick={onOpenAiHead}
              className="h-8 px-2.5 rounded-md bg-n8n-400/20 hover:bg-n8n-400/30 border border-n8n-600/45 dark:border-n8n-400/45 text-n8n-300 text-xs font-bold flex items-center gap-1.5 transition"
              title="Open AI Architect Head — generate any system design workflow + guide"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{hasAiGuide ? 'AI Guide' : 'AI Head'}</span>
            </button>
          )}
          {onToggleAiChat && (
            <button
              type="button"
              data-testid="appbar-ai-chat"
              onClick={onToggleAiChat}
              className={`h-8 px-2.5 rounded-md border text-xs font-bold flex items-center gap-1.5 transition ${
                aiChatOpen
                  ? 'bg-n8n-400 border-n8n-500 text-neutral-900 shadow-sm'
                  : 'bg-rock-800 hover:bg-rock-700 border-rock-600 text-rock-100'
              }`}
              title="Open AI Doubt Chat & History"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Chat</span>
            </button>
          )}
          {onToggleDarkMode && (
            <button
              type="button"
              data-testid="theme-toggle"
              onClick={onToggleDarkMode}
              className="h-8 w-8 rounded-md border border-rock-700 bg-rock-800 hover:bg-rock-700 text-rock-200 hover:text-rock-0 flex items-center justify-center transition"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#e1ff00]" /> : <Moon className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            className="h-8 px-2 rounded-md hover:bg-rock-800 text-rock-300 hover:text-rock-0 flex items-center gap-1 text-xs transition"
            title="Comments on this workflow"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="tabular-nums">{activeDiagram.comments.length}</span>
          </button>

          <button
            type="button"
            data-testid="appbar-share"
            onClick={onOpenShare}
            className="h-8 px-3 rounded-md border border-rock-600 bg-rock-800 hover:bg-rock-700 text-xs font-medium text-rock-100 flex items-center gap-1.5 transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            type="button"
            data-testid="appbar-export"
            onClick={onOpenExport}
            className="h-8 px-3.5 rounded-md bg-n8n-400 hover:bg-n8n-500 text-xs font-semibold text-neutral-900 flex items-center gap-1.5 transition shadow-sm"
            title="Export workflow (JSON / SVG)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          <div className="flex items-center gap-1.5 pl-2 ml-0.5 border-l border-rock-700">
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button
                  type="button"
                  data-testid="appbar-signin"
                  className="h-8 px-3 rounded-md border border-rock-600 bg-rock-800 hover:bg-rock-700 text-xs font-medium text-rock-100 transition whitespace-nowrap"
                >
                  Sign in
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button
                  type="button"
                  data-testid="appbar-signup"
                  className="h-8 px-3 rounded-md bg-neutral-900 dark:bg-white hover:opacity-90 text-xs font-semibold text-white dark:text-neutral-900 transition whitespace-nowrap"
                >
                  Sign up
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </div>
        </div>
      </header>

      {/* Active Flow Step Playback Bar (centered under header when playing a flow) */}
      {activeFlow && activeFlow.steps.length > 0 && (
        <div className="fixed left-1/2 -translate-x-1/2 top-[66px] z-30 h-9 px-3 rounded-lg bg-rock-925 border border-n8n-400/60 flex items-center gap-2 text-xs shadow-xl">
          <button
            type="button"
            onClick={() =>
              onFlowStepChange(
                activeFlowStepIndex === null
                  ? 0
                  : (activeFlowStepIndex - 1 + activeFlow.steps.length) % activeFlow.steps.length
              )
            }
            className="text-rock-300 hover:text-n8n-400"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-n8n-400 font-semibold tabular-nums">
            Step {(activeFlowStepIndex ?? 0) + 1}/{activeFlow.steps.length}:
          </span>
          <span className="text-rock-100 max-w-[260px] truncate">
            {activeFlow.steps[activeFlowStepIndex ?? 0]?.description}
          </span>
          <button
            type="button"
            onClick={() =>
              onFlowStepChange(
                activeFlowStepIndex === null
                  ? 0
                  : (activeFlowStepIndex + 1) % activeFlow.steps.length
              )
            }
            className="text-rock-300 hover:text-n8n-400"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectFlow(null);
              onFlowStepChange(null);
            }}
            className="text-rock-400 hover:text-rock-0 ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
};
