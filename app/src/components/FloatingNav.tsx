import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  GitBranch,
  HelpCircle,
  Home,
  Layers,
  MessageSquare,
  Plus,
  Redo2,
  Search,
  Shuffle,
  Undo2,
  X,
} from 'lucide-react';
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
  onGoHome: () => void;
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
  onToggleChecklist: () => void;
  onLoadSample: () => void;
}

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
  onGoHome,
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
  onToggleChecklist,
  onLoadSample,
}) => {
  const [openMenu, setOpenMenu] = useState<
    null | 'diagrams' | 'current' | 'drafts' | 'flows' | 'filter' | 'help' | 'user'
  >(null);
  const [newDiagName, setNewDiagName] = useState('');
  const [newDiagLevel, setNewDiagLevel] = useState<1 | 2 | 3>(1);
  const [newDraftName, setNewDraftName] = useState('');
  const [newFlowName, setNewFlowName] = useState('');

  const toggle = (m: typeof openMenu) => setOpenMenu((cur) => (cur === m ? null : m));
  const pillClass =
    'rounded-lg bg-rock-925/90 border border-rock-750 backdrop-blur-[4px] shadow-lg';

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
      {/* Top-Left Floating Navigation Pill + Drafts */}
      <div className="fixed left-2 top-2 z-30 flex items-center gap-2">
        <div className={`${pillClass} h-[44px] px-1.5 flex items-center`}>
          <button
            type="button"
            data-testid="editor-navbar-home"
            onClick={onGoHome}
            className="h-8 w-8 rounded-md flex items-center justify-center text-rock-200 hover:bg-rock-800 hover:text-rock-0 transition"
            title="Landscape overview"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            data-testid="editor-navbar-back"
            disabled={!canGoBack}
            onClick={onBack}
            className={`h-8 w-8 rounded-md flex items-center justify-center transition ${
              canGoBack
                ? 'text-rock-200 hover:bg-rock-800 hover:text-rock-0'
                : 'text-rock-500 opacity-50 cursor-not-allowed'
            }`}
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            data-testid="editor-navbar-forward"
            disabled={!canGoForward}
            onClick={onForward}
            className={`h-8 w-8 rounded-md flex items-center justify-center transition ${
              canGoForward
                ? 'text-rock-200 hover:bg-rock-800 hover:text-rock-0'
                : 'text-rock-500 opacity-50 cursor-not-allowed'
            }`}
            title="Forward"
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="h-4 mx-1 border-r border-rock-800/80" />

          {/* Undo / Redo */}
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className={`h-8 w-7 rounded-md flex items-center justify-center transition ${
              canUndo ? 'text-rock-200 hover:bg-rock-800' : 'text-rock-600 cursor-not-allowed'
            }`}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            className={`h-8 w-7 rounded-md flex items-center justify-center transition ${
              canRedo ? 'text-rock-200 hover:bg-rock-800' : 'text-rock-600 cursor-not-allowed'
            }`}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 mx-1.5 border-r border-rock-800/80" />

          {/* Diagrams Dropdown */}
          <div className="relative">
            <button
              type="button"
              data-testid="editor-navbar-diagrams"
              onClick={() => toggle('diagrams')}
              className="h-8 px-2.5 rounded-md text-sm font-medium text-rock-150 hover:bg-rock-800 hover:text-rock-0 transition"
            >
              Diagrams
            </button>
            {openMenu === 'diagrams' && (
              <div className="absolute left-0 top-10 w-72 rounded-lg border border-rock-750 bg-rock-925 shadow-2xl p-2.5 z-40 space-y-2">
                {([1, 2, 3] as const).map((lvl) => {
                  const group = diagrams.filter((d) => d.level === lvl);
                  return (
                    <div key={lvl}>
                      <div className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rock-400">
                        {lvl === 1 ? 'Context diagrams (L1)' : lvl === 2 ? 'App diagrams (L2)' : 'Component diagrams (L3)'}
                      </div>
                      {group.length === 0 ? (
                        <div className="px-2 py-1 text-[11px] text-rock-600">No diagrams</div>
                      ) : (
                        group.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              onSelectDiagram(d.id);
                              setOpenMenu(null);
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-md text-left text-xs flex items-center justify-between transition ${
                              d.id === activeDiagram.id
                                ? 'bg-rock-800 text-rock-0 font-medium'
                                : 'text-rock-200 hover:bg-rock-800/70'
                            }`}
                          >
                            <span className="truncate">{d.name}</span>
                            <span className="text-[10px] text-rock-400">
                              {d.placements.length}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  );
                })}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newDiagName.trim()) return;
                    onCreateDiagram(newDiagName.trim(), newDiagLevel);
                    setNewDiagName('');
                    setOpenMenu(null);
                  }}
                  className="pt-2 border-t border-rock-800 flex gap-1.5"
                >
                  <select
                    value={newDiagLevel}
                    onChange={(e) => setNewDiagLevel(Number(e.target.value) as 1 | 2 | 3)}
                    className="rounded-md bg-rock-900 border border-rock-750 px-1.5 py-1 text-[11px] text-rock-200"
                  >
                    <option value={1}>L1</option>
                    <option value={2}>L2</option>
                    <option value={3}>L3</option>
                  </select>
                  <input
                    value={newDiagName}
                    onChange={(e) => setNewDiagName(e.target.value)}
                    placeholder="New diagram..."
                    className="flex-1 rounded-md bg-rock-900 border border-rock-750 px-2 py-1 text-xs text-rock-100 placeholder:text-rock-500 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="px-2 py-1 rounded-md bg-rock-800 hover:bg-rock-700 text-xs text-rock-100"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="h-4 mx-1.5 border-r border-rock-800/80" />

          {/* Current Diagram Popover */}
          <div className="relative">
            <button
              type="button"
              data-testid="editor-navbar-current-diagram"
              onClick={() => toggle('current')}
              className="h-8 px-2.5 rounded-md text-sm font-medium text-rock-0 hover:bg-rock-800 transition flex items-center gap-2 max-w-[260px]"
            >
              <Layers className="w-4 h-4 text-rock-200 shrink-0" />
              <span className="truncate">{activeDiagram.name}</span>
            </button>
            {openMenu === 'current' && (
              <div className="absolute left-0 top-10 w-72 rounded-lg border border-rock-750 bg-rock-925 shadow-2xl p-3 z-40 space-y-2.5">
                <div className="text-[11px] font-medium text-cyan-300">
                  Level {activeDiagram.level} -{' '}
                  {activeDiagram.level === 1
                    ? 'Context diagram'
                    : activeDiagram.level === 2
                    ? 'App diagram'
                    : 'Component diagram'}
                </div>
                <div>
                  <label className="text-[11px] text-rock-400 block mb-1">Diagram name</label>
                  <input
                    value={activeDiagram.name}
                    onChange={(e) => onUpdateDiagramMeta({ name: e.target.value })}
                    className="w-full rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-xs text-rock-0 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-rock-400 block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={activeDiagram.description}
                    onChange={(e) => onUpdateDiagramMeta({ description: e.target.value })}
                    placeholder="+ Add description"
                    className="w-full rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-xs text-rock-100 placeholder:text-rock-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="pt-1 border-t border-rock-800 flex items-center justify-between text-[11px] text-rock-400">
                  <span>{activeDiagram.domain}</span>
                  <span>{activeDiagram.lastEdited}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Standalone Drafts Pill */}
        <div className="relative">
          <button
            type="button"
            data-testid="drafts-menu"
            onClick={() => toggle('drafts')}
            className={`h-[34px] px-3 rounded-lg border text-xs font-medium flex items-center gap-2 shadow-lg transition ${
              activeDraft
                ? 'bg-violet-500/20 border-violet-400/60 text-violet-200'
                : 'bg-rock-800/95 border-rock-750 hover:bg-rock-700 text-rock-100'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[120px]">{activeDraft ? activeDraft.name : 'Drafts'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-rock-400 shrink-0" />
          </button>
          {openMenu === 'drafts' && (
            <div className="absolute left-0 top-10 w-64 rounded-lg border border-rock-750 bg-rock-925 shadow-2xl p-2.5 z-40 space-y-2 text-xs">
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
                      ? 'bg-violet-500/20 text-violet-200'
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
                className="pt-2 border-t border-rock-800 flex gap-1.5"
              >
                <input
                  value={newDraftName}
                  onChange={(e) => setNewDraftName(e.target.value)}
                  placeholder="New draft..."
                  className="flex-1 rounded bg-rock-900 border border-rock-750 px-2 py-1 text-xs text-rock-100 focus:outline-none focus:border-cyan-400"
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
      </div>

      {/* Secondary Action Bar (Flows & Multi-facet Filter) */}
      <div
        data-testid="diagram-action-bar"
        className="fixed left-2 top-[62px] z-20 flex items-center gap-2"
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle('flows')}
            className={`h-8 px-3 rounded-lg border text-xs font-medium flex items-center gap-2 shadow-md transition ${
              activeFlow
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300'
                : 'bg-rock-800/95 border-rock-750 hover:bg-rock-700 text-rock-100'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[140px]">{activeFlow ? activeFlow.name : 'Flows'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-rock-400 shrink-0" />
          </button>
          {openMenu === 'flows' && (
            <div className="absolute left-0 top-9 w-64 rounded-lg border border-rock-750 bg-rock-925 shadow-2xl p-2 z-40 space-y-1.5">
              <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-rock-400">
                Flows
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
                      ? 'bg-rock-800 text-cyan-300 font-medium'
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
                className="pt-1.5 border-t border-rock-800 flex gap-1.5"
              >
                <input
                  value={newFlowName}
                  onChange={(e) => setNewFlowName(e.target.value)}
                  placeholder="New flow..."
                  className="flex-1 rounded bg-rock-900 border border-rock-750 px-2 py-1 text-xs text-rock-100 focus:outline-none focus:border-cyan-400"
                />
                <button type="submit" className="px-2 py-1 rounded bg-rock-800 hover:bg-rock-700 text-xs">
                  +
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Multi-facet Filter */}
        <div className="relative">
          <button
            type="button"
            data-testid="diagram-overlay-filter"
            onClick={() => toggle('filter')}
            className={`h-8 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 shadow-md transition ${
              activeFilterCount > 0
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300'
                : 'bg-rock-925/85 border-rock-750 hover:bg-rock-800 text-rock-200'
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
            <div className="absolute left-0 top-9 w-72 rounded-xl border border-rock-750 bg-rock-925 shadow-2xl p-3 z-40 space-y-3 text-xs">
              <input
                autoFocus
                value={filters.query}
                onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
                placeholder="Search objects..."
                className="w-full rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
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
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                          : 'bg-rock-900 border-rock-750 text-rock-300'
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
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                            : 'bg-rock-900 border-rock-750 text-rock-300'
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
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                            : 'bg-rock-900 border-rock-750 text-rock-300'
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
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                            : 'bg-rock-900 border-rock-750 text-rock-300'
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

        {/* Active Flow Step Playback Bar */}
        {activeFlow && activeFlow.steps.length > 0 && (
          <div className="h-8 px-2.5 rounded-lg bg-rock-925/95 border border-cyan-400/50 flex items-center gap-2 text-xs shadow-lg">
            <button
              type="button"
              onClick={() =>
                onFlowStepChange(
                  activeFlowStepIndex === null
                    ? 0
                    : (activeFlowStepIndex - 1 + activeFlow.steps.length) % activeFlow.steps.length
                )
              }
              className="text-rock-300 hover:text-cyan-300"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-cyan-300 font-medium tabular-nums">
              Step {(activeFlowStepIndex ?? 0) + 1}/{activeFlow.steps.length}:
            </span>
            <span className="text-rock-100 max-w-[220px] truncate">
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
              className="text-rock-300 hover:text-cyan-300"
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
      </div>

      {/* Top-Right Floating Appbar Pill */}
      <div className={`fixed right-2 top-2 z-30 ${pillClass} h-[44px] px-2 flex items-center gap-2`}>
        <button
          type="button"
          onClick={onLoadSample}
          className="px-1.5 py-1 rounded hover:bg-rock-800/70 transition text-left"
          title="Load full Blogwoman C4 sample (L1 + L2 + ADRs + Flows)"
        >
          <div className="text-xs font-medium text-cyan-300 leading-none">Trial: 7 days</div>
          <div className="mt-1 h-1 w-16 rounded-full bg-rock-600 overflow-hidden">
            <div className="h-full w-3/4 bg-cyan-300 rounded-full" />
          </div>
        </button>

        <button
          type="button"
          data-testid="search-bar-button"
          onClick={onOpenSearchModal}
          className="h-8 px-2.5 rounded-md hover:bg-rock-800 text-rock-300 hover:text-rock-0 flex items-center gap-1.5 text-xs transition"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="font-mono text-[11px] text-rock-400">Ctrl+K</span>
        </button>

        <button
          type="button"
          className="h-8 px-2 rounded-md hover:bg-rock-800 text-rock-400 hover:text-rock-100 flex items-center gap-1.5 text-xs transition"
          title="Comments on this diagram"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span className="tabular-nums">{activeDiagram.comments.length}</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => toggle('help')}
            className="h-8 w-8 rounded-md hover:bg-rock-800 text-rock-200 hover:text-rock-0 flex items-center justify-center transition"
            title="Help"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          {openMenu === 'help' && (
            <div className="absolute right-0 top-10 w-52 rounded-lg border border-rock-750 bg-rock-925 shadow-2xl py-1.5 z-40 text-xs">
              <button
                type="button"
                onClick={() => {
                  onOpenMcp();
                  setOpenMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left text-cyan-300 hover:bg-rock-800"
              >
                Connect AI (MCP)
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleChecklist();
                  setOpenMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left text-rock-200 hover:bg-rock-800"
              >
                Getting started checklist
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenShortcuts();
                  setOpenMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left text-rock-200 hover:bg-rock-800"
              >
                Keyboard shortcuts
              </button>
              <button
                type="button"
                onClick={() => {
                  onLoadSample();
                  setOpenMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left text-emerald-400 hover:bg-rock-800"
              >
                Load sample C4 landscape
              </button>
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle('user')}
            className="relative h-7 w-7 rounded-full bg-[#2b7fff] text-xs font-semibold text-rock-0 flex items-center justify-center hover:ring-2 hover:ring-rock-600 transition"
          >
            K
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-rock-925" />
          </button>
          {openMenu === 'user' && (
            <div className="absolute right-0 top-10 w-48 rounded-lg border border-rock-750 bg-rock-925 shadow-2xl p-2.5 z-40 text-xs">
              <div className="font-semibold text-rock-0">Kecome</div>
              <div className="text-rock-400 text-[11px]">Admin · Blogwoman</div>
              <div className="mt-2 pt-2 border-t border-rock-800 text-rock-300">
                0 Teammates active
              </div>
            </div>
          )}
        </div>

        {/* Share / Export Split Group */}
        <div className="flex items-center rounded-md border border-rock-750 bg-rock-800/80 overflow-hidden">
          <button
            type="button"
            data-testid="appbar-share"
            onClick={onOpenShare}
            className="h-8 px-2.5 text-xs font-medium text-rock-100 hover:bg-rock-700 transition"
          >
            Share
          </button>
          <div className="h-4 border-r border-rock-700" />
          <button
            type="button"
            data-testid="appbar-export"
            onClick={onOpenExport}
            className="h-8 w-8 flex items-center justify-center text-rock-200 hover:bg-rock-700 hover:text-rock-0 transition"
            title="Export diagram (JSON / SVG / PNG)"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </>
  );
};
