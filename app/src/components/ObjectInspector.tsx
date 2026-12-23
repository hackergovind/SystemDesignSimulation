import React, { useState } from 'react';
import { ArrowLeftRight, ArrowUpRight, BookOpen, Bot, CheckCircle2, Play, Trash2, TriangleAlert, Wrench, X } from 'lucide-react';
import { KIND_MAP, OBJECT_KINDS } from '../data/catalog';
import { getToolDocBySlug } from '../data/toolDocs';
import { evaluateSingleNodeBot, resolveNodeBot, type SingleBotReport } from '../simulation/bots';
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
  onOpenDocs?: (slug: string) => void;
}

export const ObjectInspector: React.FC<ObjectInspectorProps> = ({
  allObjects,
  teams,
  selectedObject,
  selectedConnection,
  onClose,
  onUpdateObject,
  onDeleteObject,
  onUpdateConnection,
  onFlipConnection,
  onDeleteConnection,
  onZoomIntoObject,
  onOpenDocs,
}) => {
  const [newConnTech, setNewConnTech] = useState('');
  const [botUsers, setBotUsers] = useState<number>(1000);
  const [botReport, setBotReport] = useState<{ objectId: string; data: SingleBotReport } | null>(null);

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
  const toolDoc = getToolDocBySlug(selectedObject.svgSlug);
  const botMeta = resolveNodeBot(selectedObject);
  const activeBotReport = botReport?.objectId === selectedObject.id ? botReport.data : null;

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
          <div className="flex items-center justify-end text-[10px]">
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
          {/* Deterministic Single-Node Bot Evaluator */}
          <div className="rounded-lg border border-rock-750 bg-rock-900/70 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-rock-0">
                <Bot className="w-3.5 h-3.5 text-n8n-300" />
                <span>{botMeta.label}</span>
              </span>
              <span
                className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                  botMeta.tier === 'evaluable'
                    ? 'bg-emerald-500/15 text-[#15803d] dark:text-[#4ade80]'
                    : botMeta.tier === 'modifier'
                    ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                    : 'bg-rock-800 text-rock-400'
                }`}
              >
                {botMeta.tier === 'evaluable' ? 'Bot Ready' : botMeta.tier === 'modifier' ? 'Modifier' : 'Skipped'}
              </span>
            </div>

            {botMeta.tier === 'evaluable' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={10}
                    max={500000}
                    value={botUsers}
                    onChange={(e) => setBotUsers(Math.max(10, Number(e.target.value) || 1000))}
                    className="w-24 h-7 rounded bg-rock-950 border border-rock-700 px-2 text-[11px] font-mono text-rock-0 focus:outline-none focus:border-n8n-500"
                    title="Users to test against this single tool"
                  />
                  {[1000, 5000, 10000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBotUsers(preset)}
                      className={`flex-1 h-7 rounded text-[10px] font-semibold border transition ${
                        botUsers === preset
                          ? 'bg-n8n-400/20 border-n8n-600/50 dark:border-n8n-400 text-n8n-300'
                          : 'bg-rock-950 border-rock-750 text-rock-300 hover:bg-rock-800'
                      }`}
                    >
                      {preset >= 1000 ? `${preset / 1000}k` : preset}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              data-testid="run-single-bot-btn"
              onClick={() => {
                const res = evaluateSingleNodeBot(selectedObject, botUsers);
                setBotReport({ objectId: selectedObject.id, data: res });
                onUpdateObject(selectedObject.id, { runtimeState: res.suggestedState });
              }}
              className="w-full py-2 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-[11px] font-bold flex items-center justify-center gap-1.5 transition shadow-sm"
            >
              <Play className="w-3 h-3" />
              <span>
                {botMeta.tier === 'evaluable'
                  ? `Run Bot Check (${botUsers.toLocaleString()} users)`
                  : 'Inspect Bot Status'}
              </span>
            </button>

            {activeBotReport && (
              <div className="rounded-lg border border-rock-750 bg-rock-950 p-2.5 space-y-2 text-[10.5px]">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 font-bold uppercase text-[9.5px] px-1.5 py-0.5 rounded ${
                      activeBotReport.status === 'overloaded'
                        ? 'bg-red-500/15 text-[#b91c1c] dark:text-[#f87171]'
                        : activeBotReport.status === 'warning'
                        ? 'bg-amber-500/15 text-[#b45309] dark:text-[#fcd34d]'
                        : 'bg-emerald-500/15 text-[#15803d] dark:text-[#4ade80]'
                    }`}
                  >
                    {activeBotReport.status === 'overloaded' ? (
                      <TriangleAlert className="w-3 h-3" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    <span>{activeBotReport.status}</span>
                  </span>
                  {activeBotReport.bot.tier === 'evaluable' && (
                    <span className="font-mono text-rock-300">
                      {activeBotReport.utilizationPct}% load · {activeBotReport.estLatencyMs}ms
                    </span>
                  )}
                </div>

                <p className="text-rock-100 leading-relaxed">{activeBotReport.plainSummary}</p>

                <div className="space-y-1">
                  {activeBotReport.checks.map((ch) => (
                    <div key={ch.label} className="flex items-start justify-between gap-2 text-[10px]">
                      <span className="text-rock-300 font-medium shrink-0">{ch.label}:</span>
                      <span
                        className={`text-right font-mono ${
                          ch.status === 'fail'
                            ? 'text-[#b91c1c] dark:text-[#f87171]'
                            : ch.status === 'warn'
                            ? 'text-[#b45309] dark:text-[#fcd34d]'
                            : 'text-[#15803d] dark:text-[#4ade80]'
                        }`}
                      >
                        {ch.detail}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-1.5 border-t border-rock-800 text-[10px] text-rock-300 flex items-center justify-between gap-2">
                  <span className="leading-snug">{activeBotReport.recommendation}</span>
                  {activeBotReport.suggestedPatch && (
                    <button
                      type="button"
                      onClick={() => {
                        const cfg = { ...getDefaultSimConfig(selectedObject), ...(selectedObject.simConfig ?? {}) };
                        const nextCfg = { ...cfg, ...activeBotReport.suggestedPatch };
                        onUpdateObject(selectedObject.id, { simConfig: nextCfg });
                        const rechecked = evaluateSingleNodeBot(
                          { ...selectedObject, simConfig: nextCfg },
                          botUsers
                        );
                        setBotReport({ objectId: selectedObject.id, data: rechecked });
                        onUpdateObject(selectedObject.id, { runtimeState: rechecked.suggestedState });
                      }}
                      className="px-2 py-1 rounded bg-n8n-400 hover:bg-n8n-500 text-neutral-900 font-bold flex items-center gap-1 shrink-0 transition"
                    >
                      <Wrench className="w-3 h-3" />
                      <span>Fix</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="p-4 overflow-y-auto space-y-3 text-xs">
        {toolDoc && onOpenDocs && (
          <button
            type="button"
            onClick={() => onOpenDocs(toolDoc.slug)}
            className="w-full py-2 rounded-lg bg-rock-900 hover:bg-rock-800 border border-rock-700 text-rock-0 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-n8n-300" />
            <span>Open Tool Documentation</span>
          </button>
        )}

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
      </div>
    </aside>
  );
};
