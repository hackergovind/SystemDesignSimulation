import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  DollarSign,
  Flame,
  Gauge,
  Layers,
  Play,
  ShieldAlert,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { buildPlainWorkflowReport } from '../simulation/bots';
import {
  PAYLOAD_SIZES,
  SIM_SCENARIOS,
  TRAFFIC_PATTERNS,
  type SimRequestProfile,
  type SimScenarioId,
  type SimulationResult,
} from '../simulation/engine';
import type { ModelObject, NodeSimConfig } from '../types';

interface SimulationLabDrawerProps {
  open: boolean;
  scenarioId: SimScenarioId;
  totalUsers: number;
  requestProfile: SimRequestProfile;
  allObjects?: ModelObject[];
  validationErrors?: { id: string; message: string; edgeId?: string; objectId?: string }[];
  result: SimulationResult | null;
  onClose: () => void;
  onScenarioChange: (id: SimScenarioId) => void;
  onUsersChange: (users: number) => void;
  onRequestProfileChange: (next: SimRequestProfile) => void;
  onRunTest: (scenarioId?: SimScenarioId, users?: number, profile?: SimRequestProfile) => void;
  onLoadProdTemplate: () => void;
  onSelectNode: (objectId: string) => void;
  onSelectEdge?: (edgeId: string) => void;
  onApplyFix: (objectId: string, patch: Partial<NodeSimConfig>) => void;
}

type LabTab = 'report' | 'overview' | 'trace' | 'audit';

export const SimulationLabDrawer: React.FC<SimulationLabDrawerProps> = ({
  open,
  scenarioId,
  totalUsers,
  requestProfile,
  allObjects = [],
  validationErrors = [],
  result,
  onClose,
  onScenarioChange,
  onUsersChange,
  onRequestProfileChange,
  onRunTest,
  onLoadProdTemplate,
  onSelectNode,
  onSelectEdge,
  onApplyFix,
}) => {
  const [tab, setTab] = useState<LabTab>('report');

  if (!open) return null;

  const plainReport = result
    ? buildPlainWorkflowReport(result, allObjects, result.totalUsers || totalUsers)
    : null;

  const verdictStyle =
    result?.verdict === 'PASS'
      ? 'bg-emerald-500/15 border-emerald-600/40 text-[#15803d] dark:text-[#4ade80]'
      : result?.verdict === 'DEGRADED'
      ? 'bg-amber-500/15 border-amber-500/40 text-[#b45309] dark:text-[#fcd34d]'
      : result?.verdict === 'CRASHED'
      ? 'bg-red-500/15 border-red-500/50 text-[#b91c1c] dark:text-[#fca5a5]'
      : 'bg-rock-800 border-rock-700 text-rock-300';

  const nodeList = result
    ? Object.values(result.nodeResults).sort((a, b) => b.utilizationPct - a.utilizationPct)
    : [];

  return (
    <section
      data-testid="simulation-lab-drawer"
      className="fixed left-14 right-0 bottom-0 z-30 h-[330px] border-t border-rock-700 bg-rock-925 shadow-[0_-12px_36px_rgba(0,0,0,0.14)] flex flex-col overflow-hidden"
    >
      {/* Top Control Bar */}
      <div className="px-4 py-2.5 border-b border-rock-750 flex flex-wrap items-center justify-between gap-2 bg-rock-950">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-7 w-7 rounded-lg bg-n8n-400 text-neutral-900 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="leading-tight">
            <div className="text-xs font-bold text-rock-0 flex items-center gap-2">
              <span>Production Stress-Test Lab</span>
              {result && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${verdictStyle}`}>
                  {result.verdict}
                </span>
              )}
            </div>
            <div className="text-[10px] text-rock-400">
              Simulate real concurrent users, chaos crashes & SPOF audits on your live graph
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onLoadProdTemplate}
            className="h-8 px-2.5 rounded-lg bg-rock-800 hover:bg-rock-700 border border-rock-700 text-[11px] font-semibold text-rock-100 flex items-center gap-1.5 transition"
            title="Load a full production-ready 10K-user architecture onto this diagram"
          >
            <Layers className="w-3.5 h-3.5 text-n8n-300" />
            <span>Load 10K Stack</span>
          </button>

          <button
            type="button"
            data-testid="sim-run-button"
            onClick={() => onRunTest()}
            className="h-8 px-3.5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-[11px] font-bold flex items-center gap-1.5 shadow-sm transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Run Stress Test</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-rock-800 flex items-center justify-center text-rock-400 hover:text-rock-0 transition"
            title="Close Test Lab"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scenario Selector + Traffic Slider */}
      <div className="px-4 py-2 border-b border-rock-750 flex flex-wrap items-center justify-between gap-3 bg-rock-925">
        <div className="flex flex-wrap items-center gap-1.5">
          {SIM_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                onScenarioChange(sc.id);
                onUsersChange(sc.defaultUsers);
                onRunTest(sc.id, sc.defaultUsers);
              }}
              className={`h-7 px-2.5 rounded-md text-[10.5px] font-semibold border transition ${
                scenarioId === sc.id
                  ? 'bg-n8n-400/20 border-n8n-400 text-n8n-300'
                  : 'bg-rock-900 border-rock-750 text-rock-300 hover:text-rock-0 hover:bg-rock-800'
              }`}
              title={sc.description}
            >
              {sc.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 text-[11px]">
          <span className="text-rock-400 font-medium whitespace-nowrap">Users / RPS:</span>
          <input
            type="range"
            min={50}
            max={30000}
            step={50}
            value={totalUsers}
            onChange={(e) => {
              const v = Number(e.target.value);
              onUsersChange(v);
              onRunTest(scenarioId, v);
            }}
            className="w-36 accent-[#cce600]"
          />
          <span className="font-mono font-bold text-rock-0 tabular-nums min-w-[68px] text-right">
            {totalUsers.toLocaleString()}
          </span>
          <div className="hidden xl:flex items-center gap-1">
            {[100, 1000, 5000, 15000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  onUsersChange(preset);
                  onRunTest(scenarioId, preset);
                }}
                className="px-1.5 py-0.5 rounded bg-rock-800 hover:bg-rock-700 border border-rock-700 text-[10px] font-mono text-rock-200"
              >
                {preset >= 1000 ? `${preset / 1000}K` : preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Request Pattern, Read/Write Mix & Payload Size Strip */}
      <div className="px-4 py-1.5 border-b border-rock-750 flex flex-wrap items-center justify-between gap-3 bg-rock-950/60 text-[10.5px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-rock-400 font-semibold mr-0.5">Pattern:</span>
          {TRAFFIC_PATTERNS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                const next = { ...requestProfile, pattern: p.id };
                onRequestProfileChange(next);
                onRunTest(scenarioId, totalUsers, next);
              }}
              className={`px-2 py-0.5 rounded border font-semibold transition ${
                requestProfile.pattern === p.id
                  ? 'bg-n8n-400 text-neutral-900 border-n8n-500'
                  : 'bg-rock-900 border-rock-750 text-rock-300 hover:bg-rock-800'
              }`}
              title={p.description}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-rock-300">
            <span className="text-rock-400 font-semibold">Read/Write:</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={requestProfile.readRatio}
              onChange={(e) => {
                const next = { ...requestProfile, readRatio: Number(e.target.value) };
                onRequestProfileChange(next);
                onRunTest(scenarioId, totalUsers, next);
              }}
              className="w-20 accent-[#9e6199]"
            />
            <span className="font-mono font-bold text-rock-0 tabular-nums min-w-[60px]">
              {requestProfile.readRatio}%R/{100 - requestProfile.readRatio}%W
            </span>
          </label>

          <div className="flex items-center gap-1">
            <span className="text-rock-400 font-semibold mr-0.5">Payload:</span>
            {PAYLOAD_SIZES.map((ps) => (
              <button
                key={ps.id}
                type="button"
                onClick={() => {
                  const next = { ...requestProfile, payloadSize: ps.id };
                  onRequestProfileChange(next);
                  onRunTest(scenarioId, totalUsers, next);
                }}
                className={`px-1.5 py-0.5 rounded border font-mono text-[10px] transition ${
                  requestProfile.payloadSize === ps.id
                    ? 'bg-[#9e6199] text-white border-[#9e6199]'
                    : 'bg-rock-900 border-rock-750 text-rock-300 hover:bg-rock-800'
                }`}
              >
                {ps.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="px-4 border-b border-rock-750 flex items-center justify-between bg-rock-925">
        <div className="flex items-center gap-1 text-[11px]">
          {[
            { id: 'report' as const, label: 'Easy Report' },
            { id: 'overview' as const, label: `Scorecard & Bottlenecks (${nodeList.length})` },
            { id: 'trace' as const, label: `Live Flow Trace (${result?.trace.length ?? 0})` },
            {
              id: 'audit' as const,
              label: `SPOF & Audit (${result?.findings.filter((f) => f.severity !== 'good').length ?? 0})`,
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 font-semibold border-b-2 transition ${
                tab === t.id
                  ? 'border-n8n-400 text-rock-0'
                  : 'border-transparent text-rock-400 hover:text-rock-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {result && (
          <span className="text-[10px] text-rock-400 font-mono">
            Last run {result.ranAt}
          </span>
        )}
      </div>

      {/* Body Content */}
      <div className="flex-1 overflow-y-auto p-3.5 bg-rock-900 space-y-3">
        {validationErrors.length > 0 && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 space-y-1.5 text-xs">
            <div className="font-bold text-[#b91c1c] dark:text-[#fca5a5] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>
                Connection / Graph Issues ({validationErrors.length}) — click an issue to highlight it on canvas
              </span>
            </div>
            <div className="space-y-1">
              {validationErrors.map((err) => (
                <button
                  key={err.id}
                  type="button"
                  onClick={() => {
                    if (err.edgeId && onSelectEdge) onSelectEdge(err.edgeId);
                    else if (err.objectId) onSelectNode(err.objectId);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg bg-rock-925/80 hover:bg-rock-925 border border-red-500/25 text-[11px] font-mono text-rock-100 transition"
                >
                  • {err.message}
                </button>
              ))}
            </div>
          </div>
        )}
        {!result ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-2 text-xs text-rock-400">
            <Gauge className="w-7 h-7 text-rock-500" />
            <div>
              Click <strong className="text-rock-0">Run Stress Test</strong> to simulate traffic across your architecture, or <strong className="text-rock-0">Load 10K Stack</strong> to test a full production setup.
            </div>
          </div>
        ) : tab === 'report' && plainReport ? (
          <div className="space-y-3 text-xs">
            {/* Simple Grade + Plain Headline Card */}
            <div className="rounded-xl border border-rock-750 bg-rock-925 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div
                className={`h-14 w-14 rounded-2xl flex flex-col items-center justify-center shrink-0 border-2 font-extrabold ${
                  plainReport.statusTone === 'good'
                    ? 'bg-emerald-500/15 border-emerald-500 text-[#15803d] dark:text-[#4ade80]'
                    : plainReport.statusTone === 'warn'
                    ? 'bg-amber-500/15 border-amber-500 text-[#b45309] dark:text-[#fcd34d]'
                    : 'bg-red-500/15 border-red-500 text-[#b91c1c] dark:text-[#f87171]'
                }`}
              >
                <span className="text-2xl leading-none">{plainReport.grade}</span>
                <span className="text-[9px] font-bold">{plainReport.score}/100</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-rock-0">{plainReport.statusLabel}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rock-900 border border-rock-750 text-rock-300">
                    {plainReport.evaluatedCount} bot-evaluated · {plainReport.modifierCount} modifiers · {plainReport.skippedCount} skipped
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-rock-100 leading-snug">{plainReport.headline}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* What Happened */}
              <div className="rounded-xl border border-rock-750 bg-rock-925 p-3.5 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rock-400">
                  What Happened (Simple Summary)
                </div>
                <ul className="space-y-1.5 text-rock-100">
                  {plainReport.whatHappened.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-n8n-500 shrink-0" />
                      <span className="leading-relaxed">{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Next Steps */}
              <div className="rounded-xl border border-rock-750 bg-rock-925 p-3.5 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rock-400">
                  Recommended Next Steps
                </div>
                <ol className="space-y-1.5 text-rock-100">
                  {plainReport.nextSteps.map((step, i) => (
                    <li key={step} className="flex items-start gap-2">
                      <span className="h-4 w-4 rounded-full bg-rock-850 border border-rock-700 text-[9px] font-bold text-rock-0 flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Top Bottlenecks with 1-click Fix */}
            <div className="rounded-xl border border-rock-750 bg-rock-925 p-3.5 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rock-400">
                Bottlenecks Found ({plainReport.topBottlenecks.length})
              </div>
              {plainReport.topBottlenecks.length === 0 ? (
                <div className="text-[#15803d] dark:text-[#4ade80] font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>No overloaded nodes! Every evaluated bot stayed below 70% load.</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {plainReport.topBottlenecks.map((b) => (
                    <div
                      key={b.objectId}
                      className="rounded-lg border border-rock-750 bg-rock-900 px-3 py-2 flex items-center justify-between gap-3 flex-wrap"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectNode(b.objectId)}
                        className="text-left min-w-0 flex-1 hover:underline"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-rock-0">{b.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rock-800 text-rock-300">
                            {b.botLabel}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              b.loadPct > 100
                                ? 'text-[#b91c1c] dark:text-[#f87171]'
                                : 'text-[#b45309] dark:text-[#fcd34d]'
                            }`}
                          >
                            {b.loadPct}% load
                          </span>
                        </div>
                        <div className="text-[11px] text-rock-400 mt-0.5">{b.reason}</div>
                      </button>
                      {b.fixPatch && (
                        <button
                          type="button"
                          onClick={() => onApplyFix(b.objectId, b.fixPatch!)}
                          className="px-2.5 py-1.5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-[11px] font-bold flex items-center gap-1 shrink-0 transition"
                        >
                          <Wrench className="w-3 h-3" />
                          <span>Fix ({b.fixText})</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : tab === 'overview' ? (
          <div className="space-y-3">
            {/* 5 Real-Time KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div className="rounded-lg border border-rock-750 bg-rock-925 p-2.5">
                <div className="text-[10px] text-rock-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#15803d] dark:text-[#4ade80]" /> Availability
                </div>
                <div className={`mt-0.5 text-lg font-bold tabular-nums ${
                  result.availabilityPct >= 99 ? 'text-[#15803d] dark:text-[#4ade80]' : result.availabilityPct >= 90 ? 'text-[#b45309] dark:text-[#fcd34d]' : 'text-[#b91c1c] dark:text-[#fca5a5]'
                }`}>
                  {result.availabilityPct}%
                </div>
              </div>

              <div className="rounded-lg border border-rock-750 bg-rock-925 p-2.5">
                <div className="text-[10px] text-rock-400 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-n8n-300" /> Throughput
                </div>
                <div className="mt-0.5 text-lg font-bold tabular-nums text-rock-0">
                  {result.throughputRps.toLocaleString()} <span className="text-[10px] font-normal text-rock-400">RPS</span>
                </div>
              </div>

              <div className="rounded-lg border border-rock-750 bg-rock-925 p-2.5">
                <div className="text-[10px] text-rock-400 flex items-center gap-1">
                  <Activity className="w-3 h-3 text-blue-500" /> p95 / p99 Latency
                </div>
                <div className="mt-0.5 text-lg font-bold tabular-nums text-rock-0">
                  {result.p95LatencyMs} <span className="text-[10px] font-normal text-rock-400">/ {result.p99LatencyMs}ms</span>
                </div>
              </div>

              <div className="rounded-lg border border-rock-750 bg-rock-925 p-2.5">
                <div className="text-[10px] text-rock-400 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-red-500" /> Error Rate
                </div>
                <div className={`mt-0.5 text-lg font-bold tabular-nums ${
                  result.errorRatePct === 0 ? 'text-[#15803d] dark:text-[#4ade80]' : result.errorRatePct < 5 ? 'text-[#b45309] dark:text-[#fcd34d]' : 'text-[#b91c1c] dark:text-[#fca5a5]'
                }`}>
                  {result.errorRatePct}%
                </div>
              </div>

              <div className="rounded-lg border border-rock-750 bg-rock-925 p-2.5">
                <div className="text-[10px] text-rock-400 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-purple-500" /> Est. Infra Cost
                </div>
                <div className="mt-0.5 text-lg font-bold tabular-nums text-rock-0">
                  ${result.monthlyCostUsd.toLocaleString()}<span className="text-[10px] font-normal text-rock-400">/mo</span>
                </div>
              </div>
            </div>

            {/* Live Request Pattern & Latency Sparkline Chart */}
            {result.timeline && result.timeline.length > 0 && (() => {
              const pts = result.timeline;
              const maxRps = Math.max(10, ...pts.map((p) => p.rps));
              const maxLat = Math.max(10, ...pts.map((p) => p.latencyMs));
              const w = 640;
              const h = 62;
              const stepX = w / Math.max(1, pts.length - 1);
              const rpsLine = pts
                .map((p, i) => `${(i * stepX).toFixed(1)},${(h - 6 - (p.rps / maxRps) * (h - 14)).toFixed(1)}`)
                .join(' ');
              const rpsArea = `0,${h} ${rpsLine} ${w},${h}`;
              const latLine = pts
                .map((p, i) => `${(i * stepX).toFixed(1)},${(h - 6 - (p.latencyMs / maxLat) * (h - 14)).toFixed(1)}`)
                .join(' ');
              return (
                <div className="rounded-lg border border-rock-750 bg-rock-925 px-3 py-2 flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-rock-200">
                      Request Pattern Curve ({TRAFFIC_PATTERNS.find((p) => p.id === result.requestProfile.pattern)?.label}) · Peak {result.peakRps.toLocaleString()} RPS
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[9.5px]">
                      <span className="flex items-center gap-1 text-rock-300">
                        <span className="h-2 w-2 rounded-full bg-[#9e6199]" /> RPS Curve
                      </span>
                      <span className="flex items-center gap-1 text-rock-300">
                        <span className="h-2 w-2 rounded-full bg-amber-500" /> p95 Latency
                      </span>
                    </div>
                  </div>
                  <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-14 overflow-visible">
                    <polygon points={rpsArea} fill="rgba(158, 97, 153, 0.16)" />
                    <polyline points={rpsLine} fill="none" stroke="#9e6199" strokeWidth="2.2" strokeLinejoin="round" />
                    <polyline points={latLine} fill="none" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="4 3" strokeLinejoin="round" />
                  </svg>
                </div>
              );
            })()}

            {/* Per-Node Utilization & Bottleneck Table */}
            <div className="rounded-lg border border-rock-750 bg-rock-925 overflow-hidden">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-rock-950 border-b border-rock-750 text-[10px] uppercase tracking-wider text-rock-400">
                  <tr>
                    <th className="px-3 py-1.5">Component</th>
                    <th className="px-3 py-1.5">In RPS</th>
                    <th className="px-3 py-1.5">Capacity</th>
                    <th className="px-3 py-1.5 w-40">Utilization</th>
                    <th className="px-3 py-1.5">p95 Latency</th>
                    <th className="px-3 py-1.5">Dropped</th>
                    <th className="px-3 py-1.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rock-750/60">
                  {nodeList.map((n) => {
                    const barColor =
                      n.status === 'crashed' || n.status === 'overloaded' || n.status === 'offline'
                        ? 'bg-red-500'
                        : n.status === 'warning' || n.status === 'shedding' || n.status === 'circuit_open'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500';
                    const badgeCls =
                      n.status === 'healthy'
                        ? 'bg-emerald-500/15 text-[#15803d] dark:text-[#4ade80]'
                        : n.status === 'warning' || n.status === 'shedding' || n.status === 'circuit_open'
                        ? 'bg-amber-500/15 text-[#b45309] dark:text-[#fcd34d]'
                        : 'bg-red-500/15 text-[#b91c1c] dark:text-[#fca5a5]';
                    return (
                      <tr
                        key={n.objectId}
                        onClick={() => onSelectNode(n.objectId)}
                        className="hover:bg-rock-950 cursor-pointer transition"
                      >
                        <td className="px-3 py-1.5 font-semibold text-rock-0 flex items-center gap-1.5">
                          <Cpu className="w-3 h-3 text-rock-400 shrink-0" />
                          <span className="truncate max-w-[180px]">{n.name}</span>
                        </td>
                        <td className="px-3 py-1.5 font-mono tabular-nums text-rock-200">{n.incomingRps.toLocaleString()}</td>
                        <td className="px-3 py-1.5 font-mono tabular-nums text-rock-400">{n.effectiveCapacityRps.toLocaleString()}</td>
                        <td className="px-3 py-1.5">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full bg-rock-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${Math.min(100, n.utilizationPct)}%` }}
                              />
                            </div>
                            <span className="font-mono text-[10px] w-10 text-right tabular-nums text-rock-200">
                              {n.utilizationPct}%
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-1.5 font-mono tabular-nums text-rock-200">{n.p95LatencyMs}ms</td>
                        <td className="px-3 py-1.5 font-mono tabular-nums text-rock-200">
                          {n.droppedRps > 0 ? (
                            <span className="text-[#b91c1c] dark:text-[#fca5a5] font-bold">{n.droppedRps.toLocaleString()}</span>
                          ) : (
                            '0'
                          )}
                        </td>
                        <td className="px-3 py-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase ${badgeCls}`}>
                            {n.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'trace' ? (
          <div className="rounded-lg border border-rock-750 bg-rock-925 p-3 font-mono text-[11px] space-y-1.5">
            {result.trace.map((line) => (
              <div key={line.step} className="flex items-start gap-2.5">
                <span className="text-rock-500 w-5 text-right shrink-0">#{line.step}</span>
                <span
                  className={
                    line.level === 'error'
                      ? 'text-[#b91c1c] dark:text-[#fca5a5] font-semibold'
                      : line.level === 'warn'
                      ? 'text-[#b45309] dark:text-[#fcd34d]'
                      : line.level === 'ok'
                      ? 'text-[#15803d] dark:text-[#4ade80]'
                      : 'text-rock-200'
                  }
                >
                  {line.message}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {result.findings.map((f) => {
              const cls =
                f.severity === 'critical'
                  ? 'border-red-500/40 bg-red-500/10'
                  : f.severity === 'warning'
                  ? 'border-amber-500/40 bg-amber-500/10'
                  : 'border-emerald-600/35 bg-emerald-500/10';
              const icon =
                f.severity === 'critical' ? (
                  <ShieldAlert className="w-4 h-4 text-[#b91c1c] dark:text-[#fca5a5] shrink-0 mt-0.5" />
                ) : f.severity === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-[#b45309] dark:text-[#fcd34d] shrink-0 mt-0.5" />
                ) : (
                  <Sparkles className="w-4 h-4 text-[#15803d] dark:text-[#4ade80] shrink-0 mt-0.5" />
                );
              return (
                <div key={f.id} className={`rounded-lg border p-3 flex items-start justify-between gap-3 ${cls}`}>
                  <div className="flex items-start gap-2.5 min-w-0">
                    {icon}
                    <div>
                      <div className="text-xs font-bold text-rock-0">{f.title}</div>
                      <div className="text-[11px] text-rock-300 mt-0.5">{f.detail}</div>
                    </div>
                  </div>
                  {f.fixAction && (
                    <button
                      type="button"
                      onClick={() => onApplyFix(f.fixAction!.objectId, f.fixAction!.patch)}
                      className="shrink-0 h-7 px-2.5 rounded-md bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-[10.5px] font-bold flex items-center gap-1 transition"
                    >
                      <Wrench className="w-3 h-3" />
                      <span>{f.fixAction.label}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
