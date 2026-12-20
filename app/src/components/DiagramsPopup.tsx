import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  GitBranch,
  Layers,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import type { Diagram, ModelConnection, ModelObject } from '../types';

interface DiagramsPopupProps {
  open: boolean;
  diagrams: Diagram[];
  activeDiagramId: string;
  objects: ModelObject[];
  connections: ModelConnection[];
  onClose: () => void;
  onOpenDiagram: (id: string, flowId?: string) => void;
  onCreateDiagram: (name: string) => void;
  onTogglePinDiagram: (id: string) => void;
  onDeleteDiagram: (id: string) => void;
}

export const DiagramsPopup: React.FC<DiagramsPopupProps> = ({
  open,
  diagrams,
  activeDiagramId,
  objects,
  connections,
  onClose,
  onOpenDiagram,
  onCreateDiagram,
  onTogglePinDiagram,
  onDeleteDiagram,
}) => {
  // Strictly show ONLY main L1 context diagrams (users access nested L2/L3 via nodes in the workflow)
  const mainL1Diagrams = useMemo(
    () => diagrams.filter((d) => d.level === 1 && !d.parentObjectId),
    [diagrams]
  );

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  if (!open) return null;

  const filtered = mainL1Diagrams.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.domain.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q)
    );
  });

  const activeSelection =
    mainL1Diagrams.find((d) => d.id === selectedId) ??
    mainL1Diagrams.find((d) => d.id === activeDiagramId) ??
    mainL1Diagrams[0] ??
    null;

  // Compute full data summary for the selected L1 diagram
  const placedIds = new Set(activeSelection?.placements.map((p) => p.objectId) ?? []);
  const diagramObjects = objects.filter((o) => placedIds.has(o.id));
  const diagramConnections = connections.filter(
    (c) => placedIds.has(c.sourceId) && placedIds.has(c.targetId)
  );
  const nestedChildCount = diagrams.filter(
    (d) => d.parentObjectId && placedIds.has(d.parentObjectId)
  ).length;
  const openComments = activeSelection?.comments.filter((c) => !c.resolved).length ?? 0;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateDiagram(trimmed);
    setNewName('');
    onClose();
  };

  return (
    <div
      data-testid="diagrams-popup-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        data-testid="diagrams-popup"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[82vh] rounded-2xl border border-rock-750 bg-rock-925 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-rock-750 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-n8n-400/20 border border-n8n-600/50 dark:border-n8n-400/40 flex items-center justify-center text-n8n-300 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-rock-0 flex items-center gap-2">
                <span>Diagrams</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-n8n-400/25 border border-n8n-600/35 dark:border-n8n-400/35 text-n8n-300">
                  L1 Projects ({mainL1Diagrams.length})
                </span>
              </div>
              <div className="text-[11px] text-rock-400 truncate">
                Select a main L1 project — open L2/L3 workflows directly from nodes inside the canvas
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-rock-800 flex items-center justify-center text-rock-400 hover:text-rock-0 transition"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: Left L1 list | Right Full Diagram Data */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[290px_1fr] overflow-hidden">
          {/* Left Column — Main L1 Projects */}
          <div className="border-b md:border-b-0 md:border-r border-rock-750 flex flex-col min-h-0">
            <div className="p-3 border-b border-rock-800">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-rock-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter L1 projects..."
                  className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-rock-900 border border-rock-750 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-400"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="text-xs text-rock-500 text-center py-8 px-3">
                  No L1 diagrams found.
                </div>
              ) : (
                filtered.map((d) => {
                  const isSelected = activeSelection?.id === d.id;
                  const isActive = d.id === activeDiagramId;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedId(d.id)}
                      onDoubleClick={() => {
                        onOpenDiagram(d.id);
                        onClose();
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border transition ${
                        isSelected
                          ? 'bg-n8n-400/15 border-n8n-600/55 dark:border-n8n-400/50 text-rock-0'
                          : 'border-transparent hover:bg-rock-850 text-rock-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate">{d.name}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {d.pinned && <Pin className="w-3 h-3 text-n8n-300" />}
                          {isActive && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                              OPEN
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] text-rock-400">
                        <span className="truncate">{d.domain || 'Default domain'}</span>
                        <span className="font-mono shrink-0">{d.placements.length} nodes</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Create new L1 Project */}
            <form onSubmit={handleCreate} className="p-3 border-t border-rock-750 flex gap-1.5">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="New L1 project..."
                className="flex-1 min-w-0 h-8 rounded-lg bg-rock-900 border border-rock-750 px-2.5 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-400"
              />
              <button
                type="submit"
                className="h-8 px-2.5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-xs font-bold text-neutral-900 flex items-center gap-1 transition shrink-0 shadow-sm"
                title="Create new L1 project"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>

          {/* Right Column — Full Diagram Data */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {!activeSelection ? (
              <div className="h-full flex items-center justify-center text-xs text-rock-500">
                Create or select an L1 diagram to inspect its details.
              </div>
            ) : (
              <>
                {/* Title & Actions */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-n8n-400/25 border border-n8n-600/40 dark:border-n8n-400/35 text-[10px] font-bold text-n8n-300">
                        L1 CONTEXT
                      </span>
                      <span className="text-[11px] text-rock-400">{activeSelection.domain}</span>
                      <span className="text-[11px] text-rock-500">· Updated {activeSelection.lastEdited}</span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-rock-0 truncate">
                      {activeSelection.name}
                    </h2>
                    <p className="mt-1 text-xs text-rock-400 leading-relaxed">
                      {activeSelection.description || 'No description added yet.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePinDiagram(activeSelection.id)}
                      className={`h-8 w-8 rounded-lg border flex items-center justify-center transition ${
                        activeSelection.pinned
                          ? 'bg-n8n-400/25 border-n8n-600/50 dark:border-n8n-400/40 text-n8n-300'
                          : 'border-rock-750 text-rock-400 hover:bg-rock-800 hover:text-rock-0'
                      }`}
                      title={activeSelection.pinned ? 'Unpin diagram' : 'Pin diagram'}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    {mainL1Diagrams.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteDiagram(activeSelection.id);
                          setSelectedId(null);
                        }}
                        className="h-8 w-8 rounded-lg border border-rock-750 text-rock-400 hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400 flex items-center justify-center transition"
                        title="Delete diagram"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onOpenDiagram(activeSelection.id);
                        onClose();
                      }}
                      className="h-8 px-3.5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-xs font-bold text-neutral-900 flex items-center gap-1.5 transition shadow-sm"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl border border-rock-750 bg-rock-900 p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-rock-400">
                      Nodes
                    </div>
                    <div className="mt-1 text-xl font-bold text-rock-0">{diagramObjects.length}</div>
                  </div>
                  <div className="rounded-xl border border-rock-750 bg-rock-900 p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-rock-400">
                      Connections
                    </div>
                    <div className="mt-1 text-xl font-bold text-rock-0">{diagramConnections.length}</div>
                  </div>
                  <div className="rounded-xl border border-rock-750 bg-rock-900 p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-rock-400">
                      Flows
                    </div>
                    <div className="mt-1 text-xl font-bold text-rock-0">{activeSelection.flows.length}</div>
                  </div>
                  <div className="rounded-xl border border-rock-750 bg-rock-900 p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-rock-400">
                      Comments
                    </div>
                    <div className="mt-1 text-xl font-bold text-rock-0 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-rock-400" />
                      {openComments}
                    </div>
                  </div>
                </div>

                {/* Nested L2/L3 note */}
                {nestedChildCount > 0 && (
                  <div className="rounded-xl border border-rock-750 bg-rock-900/60 px-3.5 py-2.5 flex items-center gap-2 text-xs text-rock-300">
                    <GitBranch className="w-3.5 h-3.5 text-n8n-300 shrink-0" />
                    <span>
                      Contains <strong className="text-rock-0">{nestedChildCount}</strong> nested L2/L3 child{' '}
                      {nestedChildCount === 1 ? 'workflow' : 'workflows'} — open them from nodes inside this workflow.
                    </span>
                  </div>
                )}

                {/* Objects inside this L1 diagram */}
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-rock-400 mb-2">
                    Workflow Nodes ({diagramObjects.length})
                  </div>
                  {diagramObjects.length === 0 ? (
                    <div className="text-xs text-rock-500 rounded-xl border border-dashed border-rock-750 p-4 text-center">
                      No nodes placed yet — click Open to start building.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {diagramObjects.map((o) => (
                        <span
                          key={o.id}
                          className="px-2.5 py-1 rounded-lg border border-rock-750 bg-rock-900 text-xs text-rock-100 flex items-center gap-1.5"
                        >
                          <span className="font-medium truncate max-w-[180px]">{o.name}</span>
                          <span className="text-[9px] uppercase text-rock-400">{o.kind}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Connections */}
                {diagramConnections.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-rock-400 mb-2">
                      Connections ({diagramConnections.length})
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                      {diagramConnections.map((c) => {
                        const src = objects.find((o) => o.id === c.sourceId)?.name ?? c.sourceId;
                        const tgt = objects.find((o) => o.id === c.targetId)?.name ?? c.targetId;
                        return (
                          <div
                            key={c.id}
                            className="px-3 py-1.5 rounded-lg bg-rock-900 border border-rock-800 text-xs flex items-center justify-between gap-2"
                          >
                            <span className="text-rock-100 truncate">
                              {src} <span className="text-rock-500">→</span> {tgt}
                            </span>
                            {c.label && (
                              <span className="text-[10px] text-rock-400 truncate max-w-[180px]">
                                {c.label}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Flows */}
                {activeSelection.flows.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-rock-400 mb-2">
                      Flows ({activeSelection.flows.length})
                    </div>
                    <div className="space-y-1.5">
                      {activeSelection.flows.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            onOpenDiagram(activeSelection.id, f.id);
                            onClose();
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-rock-900 hover:bg-rock-850 border border-rock-750 text-left flex items-center justify-between transition"
                        >
                          <span className="text-xs font-medium text-rock-100 flex items-center gap-2 truncate">
                            <Shuffle className="w-3.5 h-3.5 text-n8n-300 shrink-0" />
                            <span className="truncate">{f.name}</span>
                          </span>
                          <span className="text-[10px] text-rock-400 shrink-0">
                            {f.steps.length} steps →
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
