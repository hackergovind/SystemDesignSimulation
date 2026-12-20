import React, { useState } from 'react';
import { ArrowLeftRight, ArrowUpRight, Play, Trash2, X } from 'lucide-react';
import { KIND_MAP, OBJECT_KINDS } from '../data/catalog';
import { runMicroSim, type DeterministicSimOutput } from '../data/svgRegistry';
import { getDefaultSimConfig } from '../simulation/engine';
import { N8nNodeCard } from './N8nSystemNode';
import {
  Diagram,
  ModelConnection,
  ModelObject,
  ObjectKind,
  ObjectStatus,
  SvgRuntimeState,
  TeamRecord,
} from '../types';

interface ObjectInspectorProps {
  allObjects: ModelObject[];
  allConnections: ModelConnection[];
  allDiagrams: Diagram[];
  teams: TeamRecord[];
  selectedObject: ModelObject | null;
  selectedConnection: ModelConnection | null;
  onClose: () => void;
  onUpdateObject: (id: string, patch: Partial<ModelObject>) => void;
  onDeleteObject: (id: string) => void;
  onUpdateConnection: (id: string, patch: Partial<ModelConnection>) => void;
  onFlipConnection: (id: string) => void;
  onDeleteConnection: (id: string) => void;
  onOpenDiagram: (diagramId: string) => void;
  onZoomIntoObject: (objectId: string) => void;
}

type InspectorTab = 'details' | 'connections' | 'diagrams' | 'tags' | 'technology';

export const ObjectInspector: React.FC<ObjectInspectorProps> = ({
  allObjects,
  allConnections,
  allDiagrams,
  teams,
  selectedObject,
  selectedConnection,
  onClose,
  onUpdateObject,
  onDeleteObject,
  onUpdateConnection,
  onFlipConnection,
  onDeleteConnection,
  onOpenDiagram,
  onZoomIntoObject,
}) => {
  const [tab, setTab] = useState<InspectorTab>('details');
  const [newTag, setNewTag] = useState('');
  const [newTech, setNewTech] = useState('');
  const [newConnTech, setNewConnTech] = useState('');
  const [simResult, setSimResult] = useState<DeterministicSimOutput | null>(null);

  if (!selectedObject && !selectedConnection) return null;

  if (selectedConnection) {
    const src = allObjects.find((n) => n.id === selectedConnection.sourceId);
    const tgt = allObjects.find((n) => n.id === selectedConnection.targetId);
    return (
      <aside className="fixed right-0 top-14 bottom-0 z-30 w-[360px] max-w-[calc(100vw-56px)] border-l border-rock-750 bg-rock-925 shadow-2xl p-4 space-y-3 text-xs overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-cyan-300 font-semibold">
              Connection
            </div>
            <div className="text-rock-300 mt-0.5">
              {src?.name ?? 'Unknown'} {selectedConnection.direction === 'two-way' ? '↔' : '→'}{' '}
              {tgt?.name ?? 'Unknown'}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-md hover:bg-rock-800 flex items-center justify-center text-rock-400 hover:text-rock-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <label className="text-[11px] text-rock-400 block mb-1">Label</label>
          <input
            value={selectedConnection.label}
            onChange={(e) => onUpdateConnection(selectedConnection.id, { label: e.target.value })}
            className="w-full rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-rock-0 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-rock-400 block mb-1">Direction</label>
            <select
              value={selectedConnection.direction}
              onChange={(e) =>
                onUpdateConnection(selectedConnection.id, {
                  direction: e.target.value as 'one-way' | 'two-way',
                })
              }
              className="w-full rounded-md bg-rock-900 border border-rock-750 px-2 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="one-way">One-way (→)</option>
              <option value="two-way">Two-way (↔)</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-rock-400 block mb-1">Status</label>
            <select
              value={selectedConnection.status}
              onChange={(e) =>
                onUpdateConnection(selectedConnection.id, {
                  status: e.target.value as ObjectStatus,
                })
              }
              className="w-full rounded-md bg-rock-900 border border-rock-750 px-2 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="live">Live</option>
              <option value="future">Future</option>
              <option value="deprecated">Deprecated</option>
              <option value="removed">Removed</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-[11px] text-rock-400 block mb-1">Description</label>
          <textarea
            rows={2}
            value={selectedConnection.description}
            onChange={(e) =>
              onUpdateConnection(selectedConnection.id, { description: e.target.value })
            }
            className="w-full rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label className="text-[11px] text-rock-400 block mb-1">Technology</label>
          <div className="flex flex-wrap gap-1 mb-1.5">
            {selectedConnection.technology.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rock-800 text-cyan-300 border border-rock-700"
              >
                {t}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConnection(selectedConnection.id, {
                      technology: selectedConnection.technology.filter((x) => x !== t),
                    })
                  }
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newConnTech.trim()) return;
              onUpdateConnection(selectedConnection.id, {
                technology: Array.from(new Set([...selectedConnection.technology, newConnTech.trim()])),
              });
              setNewConnTech('');
            }}
            className="flex gap-1.5"
          >
            <input
              value={newConnTech}
              onChange={(e) => setNewConnTech(e.target.value)}
              placeholder="e.g. HTTPS, gRPC..."
              className="flex-1 rounded-md bg-rock-900 border border-rock-750 px-2 py-1 text-rock-100 focus:outline-none focus:border-cyan-400"
            />
            <button type="submit" className="px-2 py-1 rounded-md bg-rock-800 hover:bg-rock-700">
              Add
            </button>
          </form>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => onFlipConnection(selectedConnection.id)}
            className="flex-1 rounded-md bg-rock-800 hover:bg-rock-700 border border-rock-700 py-1.5 text-rock-100 flex items-center justify-center gap-1.5 transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Flip</span>
          </button>
          <button
            type="button"
            onClick={() => onDeleteConnection(selectedConnection.id)}
            className="flex-1 rounded-md bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 py-1.5 text-[#b91c1c] dark:text-[#fca5a5] font-medium flex items-center justify-center gap-1.5 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </aside>
    );
  }

  if (!selectedObject) return null;

  const meta = KIND_MAP[selectedObject.kind];
  const objConnections = allConnections.filter(
    (c) => c.sourceId === selectedObject.id || c.targetId === selectedObject.id
  );
  const appearingDiagrams = allDiagrams.filter((d) =>
    d.placements.some((p) => p.objectId === selectedObject.id)
  );

  return (
    <aside className="fixed right-0 top-14 bottom-0 z-30 w-[360px] max-w-[calc(100vw-56px)] border-l border-rock-750 bg-rock-925 shadow-2xl overflow-hidden flex flex-col">
      <div className="px-4 pt-3.5 pb-2.5 border-b border-rock-800 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span
            className="inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
            style={{ backgroundColor: meta.badgeBg, color: meta.accent }}
          >
            {meta.label} · L{selectedObject.level}
          </span>
          <h3 className="mt-1 text-sm font-semibold text-rock-0 truncate">{selectedObject.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-7 w-7 rounded-md hover:bg-rock-800 flex items-center justify-center text-rock-400 hover:text-rock-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Live SVG Runtime State & Deterministic Micro-Sim Controls */}
      {selectedObject.svgSlug && (
        <div className="px-4 py-3 border-b border-rock-800 bg-rock-950/60 space-y-2.5 text-xs">
          <div className="w-full py-4 rounded-xl bg-rock-950 border border-rock-750 flex items-center justify-center">
            <N8nNodeCard
              state={selectedObject.runtimeState ?? 'active'}
              meta={{
                slug: selectedObject.svgSlug,
                name: selectedObject.name,
                subtitle: selectedObject.description,
                category: selectedObject.registryCategory,
                group: selectedObject.registryGroup,
                accent: selectedObject.accentColor,
                mode: selectedObject.nodeMode,
                inPort: selectedObject.inPortType,
                outPort: selectedObject.outPortType,
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-1.5 text-[10px]">
            <span
              className={`px-1.5 py-0.5 rounded font-bold uppercase ${
                selectedObject.nodeMode === 'executable'
                  ? 'bg-emerald-500/15 text-[#15803d] dark:text-[#4ade80] border border-emerald-600/35'
                  : 'bg-rock-800 text-rock-300 border border-rock-700'
              }`}
            >
              {selectedObject.nodeMode === 'executable' ? 'EXECUTABLE (SIM)' : 'DESIGN_ONLY'}
            </span>
            <span className="font-mono text-rock-400">
              {selectedObject.inPortType ?? 'any'} → {selectedObject.outPortType ?? 'any'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(['active', 'off', 'error'] as SvgRuntimeState[]).map((st) => {
              const cur = selectedObject.runtimeState ?? 'active';
              const activeCls =
                st === 'active'
                  ? 'bg-emerald-500/20 border-emerald-600 text-[#15803d] dark:text-[#4ade80]'
                  : st === 'off'
                  ? 'bg-rock-750 border-rock-500 text-rock-100'
                  : 'bg-red-500/15 border-red-500 text-[#b91c1c] dark:text-[#fca5a5]';
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateObject(selectedObject.id, { runtimeState: st })}
                  className={`py-1 rounded-md text-[10px] font-bold uppercase border transition ${
                    cur === st
                      ? activeCls
                      : 'bg-rock-900 border-rock-800 text-rock-400 hover:text-rock-100'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              const res = runMicroSim(selectedObject);
              setSimResult(res);
              onUpdateObject(selectedObject.id, { runtimeState: res.suggestedState });
            }}
            className="w-full py-2 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition shadow-sm"
          >
            <Play className="w-3 h-3" />
            <span>
              {selectedObject.nodeMode === 'executable'
                ? 'Execute step (Sim)'
                : 'Preview Port Contract Trace'}
            </span>
          </button>
          {simResult && (
            <div className="rounded-lg border border-rock-750 bg-rock-900 p-2 space-y-1.5 text-[10px]">
              <div className="font-bold text-rock-100">{simResult.title}</div>
              <div className="grid grid-cols-3 gap-1">
                {simResult.metrics.map((m) => (
                  <div key={m.label} className="rounded bg-rock-950 p-1 text-center">
                    <div className="text-[8.5px] text-rock-400">{m.label}</div>
                    <div
                      className={`font-mono font-bold ${
                        m.status === 'err'
                          ? 'text-[#b91c1c] dark:text-[#f87171]'
                          : m.status === 'warn'
                          ? 'text-[#b45309] dark:text-[#fcd34d]'
                          : 'text-[#15803d] dark:text-[#4ade80]'
                      }`}
                    >
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
              <div className="font-mono text-[9px] text-rock-300 bg-rock-950 rounded p-1.5 space-y-0.5">
                {simResult.trace.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="px-3 pt-2 flex gap-1 border-b border-rock-800 overflow-x-auto text-[11px]">
        {(['details', 'connections', 'diagrams', 'tags', 'technology'] as InspectorTab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-2 py-1.5 capitalize border-b-2 transition ${
              tab === t
                ? 'border-cyan-300 text-rock-0 font-medium'
                : 'border-transparent text-rock-400 hover:text-rock-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-4 overflow-y-auto space-y-3 text-xs">
        {tab === 'details' && (
          <>
            <div>
              <label className="text-[11px] text-rock-400 block mb-1">Name</label>
              <input
                value={selectedObject.name}
                onChange={(e) => onUpdateObject(selectedObject.id, { name: e.target.value })}
                className="w-full rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-rock-0 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-rock-400 block mb-1">Type</label>
                <select
                  value={selectedObject.kind}
                  onChange={(e) => {
                    const kind = e.target.value as ObjectKind;
                    onUpdateObject(selectedObject.id, { kind, level: KIND_MAP[kind].level });
                  }}
                  className="w-full rounded-md bg-rock-900 border border-rock-750 px-2 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
                >
                  {OBJECT_KINDS.map((k) => (
                    <option key={k.kind} value={k.kind}>
                      {k.label} (L{k.level})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-rock-400 block mb-1">Status</label>
                <select
                  value={selectedObject.status}
                  onChange={(e) =>
                    onUpdateObject(selectedObject.id, { status: e.target.value as ObjectStatus })
                  }
                  className="w-full rounded-md bg-rock-900 border border-rock-750 px-2 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
                >
                  <option value="live">Live</option>
                  <option value="future">Future</option>
                  <option value="deprecated">Deprecated</option>
                  <option value="removed">Removed</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] text-rock-400 block mb-1">Ownership team</label>
              <select
                value={selectedObject.teamId ?? ''}
                onChange={(e) =>
                  onUpdateObject(selectedObject.id, {
                    teamId: e.target.value || undefined,
                  })
                }
                className="w-full rounded-md bg-rock-900 border border-rock-750 px-2 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
              >
                <option value="">No team assigned</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] text-rock-400 block mb-1">Description</label>
              <textarea
                rows={3}
                value={selectedObject.description}
                onChange={(e) => onUpdateObject(selectedObject.id, { description: e.target.value })}
                placeholder="Describe responsibilities..."
                className="w-full rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-rock-100 placeholder:text-rock-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Production Simulation Specs */}
            {(() => {
              const cfg = { ...getDefaultSimConfig(selectedObject), ...(selectedObject.simConfig ?? {}) };
              const updateCfg = (patch: Partial<typeof cfg>) =>
                onUpdateObject(selectedObject.id, { simConfig: { ...cfg, ...patch } });
              return (
                <div className="rounded-lg border border-rock-750 bg-rock-950 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-rock-200">
                      Production Specs
                    </span>
                    <label className="flex items-center gap-1.5 text-[10.5px] text-rock-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(cfg.autoScale)}
                        onChange={(e) => updateCfg({ autoScale: e.target.checked })}
                        className="accent-[#cce600]"
                      />
                      Auto-Scale (3.2×)
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-rock-400 block mb-0.5">RPS / pod</label>
                      <input
                        type="number"
                        min={10}
                        value={cfg.capacityRps}
                        onChange={(e) => updateCfg({ capacityRps: Math.max(10, Number(e.target.value) || 10) })}
                        className="w-full rounded bg-rock-900 border border-rock-700 px-2 py-1 text-[11px] font-mono text-rock-0"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-rock-400 block mb-0.5">Replicas</label>
                      <input
                        type="number"
                        min={1}
                        max={64}
                        value={cfg.replicas}
                        onChange={(e) => updateCfg({ replicas: Math.min(64, Math.max(1, Number(e.target.value) || 1)) })}
                        className="w-full rounded bg-rock-900 border border-rock-700 px-2 py-1 text-[11px] font-mono text-rock-0"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-rock-400 block mb-0.5">Base ms</label>
                      <input
                        type="number"
                        min={1}
                        value={cfg.baseLatencyMs}
                        onChange={(e) => updateCfg({ baseLatencyMs: Math.max(1, Number(e.target.value) || 1) })}
                        className="w-full rounded bg-rock-900 border border-rock-700 px-2 py-1 text-[11px] font-mono text-rock-0"
                      />
                    </div>
                  </div>
                </div>
              );
            })()}

            {selectedObject.level < 3 && selectedObject.kind !== 'person' && selectedObject.kind !== 'bot' && (
              <button
                type="button"
                onClick={() => onZoomIntoObject(selectedObject.id)}
                className="w-full rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 py-1.5 text-cyan-300 font-medium flex items-center justify-center gap-1.5 transition"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Zoom into L{selectedObject.level + 1} diagram</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onDeleteObject(selectedObject.id)}
              className="w-full rounded-md bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 py-1.5 text-[#b91c1c] dark:text-[#fca5a5] font-medium flex items-center justify-center gap-1.5 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete model object</span>
            </button>
          </>
        )}

        {tab === 'connections' && (
          <div className="space-y-2">
            {objConnections.length === 0 ? (
              <div className="text-rock-500">
                No connections yet. Hover over a node and drag from its right-side `+` port to connect.
              </div>
            ) : (
              objConnections.map((c) => {
                const otherId = c.sourceId === selectedObject.id ? c.targetId : c.sourceId;
                const other = allObjects.find((n) => n.id === otherId);
                return (
                  <div
                    key={c.id}
                    className="rounded-lg border border-rock-800 bg-rock-900 p-2.5 space-y-1"
                  >
                    <div className="font-medium text-rock-100">
                      {c.sourceId === selectedObject.id ? '→' : '←'} {other?.name ?? 'Unknown'}
                    </div>
                    <div className="text-rock-400">{c.label || 'Unlabeled'}</div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'diagrams' && (
          <div className="space-y-2">
            {appearingDiagrams.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpenDiagram(d.id)}
                className="w-full rounded-lg border border-rock-800 hover:border-cyan-400/50 bg-rock-900 p-2.5 text-left flex items-center justify-between"
              >
                <span className="font-medium text-rock-100">{d.name}</span>
                <span className="text-[10px] text-cyan-300">L{d.level}</span>
              </button>
            ))}
          </div>
        )}

        {tab === 'tags' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {selectedObject.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rock-800 border border-rock-700 text-rock-100"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateObject(selectedObject.id, {
                        tags: selectedObject.tags.filter((t) => t !== tag),
                      })
                    }
                    className="text-rock-400 hover:text-rock-0"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTag.trim()) return;
                onUpdateObject(selectedObject.id, {
                  tags: Array.from(new Set([...selectedObject.tags, newTag.trim()])),
                });
                setNewTag('');
              }}
              className="flex gap-1.5"
            >
              <input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add tag..."
                className="flex-1 rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-md bg-rock-800 hover:bg-rock-700 text-rock-100"
              >
                Add
              </button>
            </form>
          </div>
        )}

        {tab === 'technology' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {selectedObject.technology.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rock-800 border border-rock-700 text-cyan-300"
                >
                  {tech}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateObject(selectedObject.id, {
                        technology: selectedObject.technology.filter((t) => t !== tech),
                      })
                    }
                    className="text-rock-400 hover:text-rock-0"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTech.trim()) return;
                onUpdateObject(selectedObject.id, {
                  technology: Array.from(new Set([...selectedObject.technology, newTech.trim()])),
                });
                setNewTech('');
              }}
              className="flex gap-1.5"
            >
              <input
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                placeholder="Add technology..."
                className="flex-1 rounded-md bg-rock-900 border border-rock-750 px-2.5 py-1.5 text-rock-100 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-md bg-rock-800 hover:bg-rock-700 text-rock-100"
              >
                Add
              </button>
            </form>
          </div>
        )}
      </div>
    </aside>
  );
};
