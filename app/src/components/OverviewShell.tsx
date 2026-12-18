import React, { useState } from 'react';
import {
  BookOpen,
  Boxes,
  Cpu,
  FileText,
  GitBranch,
  History,
  Home,
  Layers,
  Network,
  Pin,
  Plus,
  Search,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AdrRecord,
  DraftRecord,
  LandscapeState,
  OverviewSection,
  TeamRecord,
} from '../types';

interface OverviewShellProps {
  landscape: LandscapeState;
  onOpenDiagram: (id: string, flowId?: string) => void;
  onCreateDiagram: (name: string, level: 1 | 2 | 3) => void;
  onTogglePinDiagram: (id: string) => void;
  onLoadSample: () => void;
  onDeleteObject: (id: string) => void;
  onCreateDraft: (name: string) => void;
  onUpdateDraftStatus: (id: string, status: DraftRecord['status']) => void;
  onCreateAdr: (title: string, context: string, decision: string) => void;
  onUpdateAdrStatus: (id: string, status: AdrRecord['status']) => void;
  onCreateTeam: (name: string, color: string) => void;
}

const SIDEBAR_ITEMS: { id: OverviewSection; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <Home className="w-4 h-4" /> },
  { id: 'diagrams', label: 'Diagrams', icon: <Layers className="w-4 h-4" /> },
  { id: 'model-objects', label: 'Model objects', icon: <Boxes className="w-4 h-4" /> },
  { id: 'model-viewer', label: 'Model viewer', icon: <Network className="w-4 h-4" /> },
  { id: 'model-connections', label: 'Model connections', icon: <Share2 className="w-4 h-4" /> },
  { id: 'flows', label: 'Flows', icon: <Shuffle className="w-4 h-4" /> },
  { id: 'dependencies', label: 'Dependencies', icon: <FileText className="w-4 h-4" /> },
  { id: 'drafts', label: 'Drafts', icon: <GitBranch className="w-4 h-4" /> },
  { id: 'adrs', label: 'Decision records', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'teams', label: 'Ownership teams', icon: <Users className="w-4 h-4" /> },
  { id: 'technologies', label: 'Technologies', icon: <Cpu className="w-4 h-4" /> },
  { id: 'history', label: 'History', icon: <History className="w-4 h-4" /> },
];

export const OverviewShell: React.FC<OverviewShellProps> = ({
  landscape,
  onOpenDiagram,
  onCreateDiagram,
  onTogglePinDiagram,
  onLoadSample,
  onDeleteObject,
  onCreateDraft,
  onUpdateDraftStatus,
  onCreateAdr,
  onUpdateAdrStatus,
  onCreateTeam,
}) => {
  const [section, setSection] = useState<OverviewSection>('overview');
  const [search, setSearch] = useState('');
  const [newDraft, setNewDraft] = useState('');
  const [newAdrTitle, setNewAdrTitle] = useState('');
  const [newAdrDecision, setNewAdrDecision] = useState('');
  const [newTeamName, setNewTeamName] = useState('');

  const techCounts = new Map<string, number>();
  landscape.objects.forEach((o) =>
    o.technology.forEach((t) => techCounts.set(t, (techCounts.get(t) ?? 0) + 1))
  );
  landscape.connections.forEach((c) =>
    c.technology.forEach((t) => techCounts.set(t, (techCounts.get(t) ?? 0) + 1))
  );

  const rootObjects = landscape.objects.filter((o) => !o.parentObjectId);

  return (
    <div className="w-full h-full bg-rock-900 text-rock-100 flex">
      {/* Left Navigation Sidebar */}
      <aside className="w-60 shrink-0 border-r border-rock-800 bg-rock-925 flex flex-col">
        <div className="h-14 px-4 border-b border-rock-800 flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-md bg-rock-800 border border-rock-700 flex items-center justify-center text-xs font-bold text-rock-0">
            B
          </div>
          <div className="truncate">
            <div className="text-sm font-semibold text-rock-0 leading-none">{landscape.name}</div>
            <div className="text-[11px] text-rock-400 mt-0.5">{landscape.version}</div>
          </div>
        </div>

        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id);
                setSearch('');
              }}
              className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition ${
                section === item.id
                  ? 'bg-rock-800 text-rock-0'
                  : 'text-rock-300 hover:bg-rock-800/60 hover:text-rock-100'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-rock-0">
                {SIDEBAR_ITEMS.find((i) => i.id === section)?.label}
              </h1>
              <p className="text-xs text-rock-400 mt-1">
                {landscape.name} landscape · {landscape.diagrams.length} diagrams ·{' '}
                {landscape.objects.length} objects · {landscape.connections.length} connections
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onLoadSample}
                className="px-3 py-2 rounded-lg bg-rock-800 hover:bg-rock-700 border border-rock-750 text-xs font-medium text-cyan-300 flex items-center gap-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Load full sample</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onCreateDiagram(`Diagram ${landscape.diagrams.length + 1}`, 1)
                }
                className="px-3 py-2 rounded-lg bg-rock-0 hover:bg-rock-150 text-rock-950 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create diagram</span>
              </button>
            </div>
          </div>

          {section === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Diagrams', val: landscape.diagrams.length },
                  { label: 'Model Objects', val: landscape.objects.length },
                  { label: 'Connections', val: landscape.connections.length },
                  { label: 'Open ADRs', val: landscape.adrs.length },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-rock-800 bg-rock-925 p-4">
                    <div className="text-[11px] text-rock-400">{stat.label}</div>
                    <div className="mt-1 text-2xl font-bold text-rock-0 tabular-nums">{stat.val}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-rock-800 bg-rock-925 p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-rock-0">Pinned diagrams</h2>
                  {landscape.diagrams.filter((d) => d.pinned).length === 0 ? (
                    <p className="text-xs text-rock-500">Nothing pinned yet</p>
                  ) : (
                    landscape.diagrams
                      .filter((d) => d.pinned)
                      .map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => onOpenDiagram(d.id)}
                          className="w-full rounded-lg border border-rock-800 bg-rock-900 hover:border-cyan-400/50 px-3 py-2.5 text-left flex items-center justify-between transition"
                        >
                          <div>
                            <div className="text-xs font-medium text-rock-0">{d.name}</div>
                            <div className="text-[11px] text-rock-400">
                              Level {d.level} · {d.placements.length} objects
                            </div>
                          </div>
                          <span className="text-[11px] text-cyan-300">Open →</span>
                        </button>
                      ))
                  )}
                </div>

                <div className="rounded-xl border border-rock-800 bg-rock-925 p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-rock-0">Recent activity</h2>
                  <div className="space-y-2 text-xs">
                    {landscape.history.slice(0, 5).map((h) => (
                      <div key={h.id} className="flex items-center justify-between gap-2 text-rock-300">
                        <span className="truncate">
                          <span className="font-medium text-rock-100">{h.actor}</span> {h.action}{' '}
                          <span className="text-cyan-300">{h.target}</span>
                        </span>
                        <span className="text-[10px] text-rock-500 whitespace-nowrap">
                          {h.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'diagrams' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {landscape.diagrams.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl border border-rock-800 bg-rock-925 hover:border-cyan-400/50 p-4 space-y-3 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-cyan-300 font-medium">Level {d.level}</span>
                    <button
                      type="button"
                      onClick={() => onTogglePinDiagram(d.id)}
                      className={`p-1 rounded ${d.pinned ? 'text-cyan-300' : 'text-rock-500 hover:text-rock-200'}`}
                      title="Pin diagram"
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDiagram(d.id)}
                    className="block text-left w-full"
                  >
                    <div className="text-sm font-semibold text-rock-0">{d.name}</div>
                    <div className="mt-1 text-xs text-rock-400">
                      {d.placements.length} objects · {d.flows.length} flows
                    </div>
                  </button>
                </div>
              ))}
            </div>
          )}

          {section === 'model-objects' && (
            <div className="space-y-3">
              <div className="relative max-w-sm">
                <Search className="w-3.5 h-3.5 text-rock-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search model objects..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-rock-925 border border-rock-800 text-xs text-rock-100 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="rounded-xl border border-rock-800 bg-rock-925 overflow-hidden">
                {landscape.objects.length === 0 ? (
                  <div className="p-6 text-xs text-rock-400">
                    No model objects yet. Add objects in a diagram or load the sample C4 model.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="bg-rock-900 border-b border-rock-800 text-rock-400">
                      <tr>
                        <th className="px-4 py-2.5">Name</th>
                        <th className="px-4 py-2.5">Type</th>
                        <th className="px-4 py-2.5">Level</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5">Technology</th>
                        <th className="px-4 py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rock-800/70">
                      {landscape.objects
                        .filter((o) => o.name.toLowerCase().includes(search.toLowerCase()))
                        .map((o) => (
                          <tr key={o.id} className="hover:bg-rock-900/60">
                            <td className="px-4 py-2.5 font-medium text-rock-0">{o.name}</td>
                            <td className="px-4 py-2.5 text-rock-300 uppercase">{o.kind}</td>
                            <td className="px-4 py-2.5 text-rock-400">L{o.level}</td>
                            <td className="px-4 py-2.5 text-emerald-400 capitalize">{o.status}</td>
                            <td className="px-4 py-2.5 text-cyan-300">
                              {o.technology.join(', ') || '—'}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => onDeleteObject(o.id)}
                                className="text-rock-500 hover:text-red-400"
                              >
                                <Trash2 className="w-3.5 h-3.5 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {section === 'model-viewer' && (
            <div className="rounded-xl border border-rock-800 bg-rock-925 p-5 space-y-3 text-xs">
              {rootObjects.length === 0 ? (
                <div className="text-rock-400">No objects in hierarchy yet.</div>
              ) : (
                rootObjects.map((root) => {
                  const children = landscape.objects.filter((o) => o.parentObjectId === root.id);
                  return (
                    <div key={root.id} className="rounded-lg border border-rock-800 bg-rock-900 p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-rock-0">
                          {root.name}{' '}
                          <span className="text-[10px] text-cyan-300 uppercase ml-1">
                            {root.kind} · L{root.level}
                          </span>
                        </span>
                      </div>
                      {children.length > 0 && (
                        <div className="mt-2 ml-4 pl-3 border-l border-rock-750 space-y-1.5">
                          {children.map((ch) => (
                            <div key={ch.id} className="text-rock-200 flex items-center gap-2">
                              <span className="text-rock-500">└</span>
                              <span>{ch.name}</span>
                              <span className="text-[10px] text-rock-400 uppercase">
                                {ch.kind} · L{ch.level}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {section === 'model-connections' && (
            <div className="rounded-xl border border-rock-800 bg-rock-925 overflow-hidden">
              {landscape.connections.length === 0 ? (
                <div className="p-6 text-xs text-rock-400">No connections defined yet.</div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-rock-900 border-b border-rock-800 text-rock-400">
                    <tr>
                      <th className="px-4 py-2.5">Source</th>
                      <th className="px-4 py-2.5">Label</th>
                      <th className="px-4 py-2.5">Target</th>
                      <th className="px-4 py-2.5">Tech</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rock-800/70">
                    {landscape.connections.map((c) => (
                      <tr key={c.id} className="hover:bg-rock-900/60">
                        <td className="px-4 py-2.5 font-medium text-rock-0">
                          {landscape.objects.find((o) => o.id === c.sourceId)?.name ?? 'Unknown'}
                        </td>
                        <td className="px-4 py-2.5 text-cyan-300">{c.label}</td>
                        <td className="px-4 py-2.5 text-rock-100">
                          {landscape.objects.find((o) => o.id === c.targetId)?.name ?? 'Unknown'}
                        </td>
                        <td className="px-4 py-2.5 text-rock-400">
                          {c.technology.join(', ') || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {section === 'flows' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {landscape.diagrams.flatMap((d) =>
                d.flows.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl border border-rock-800 bg-rock-925 p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-rock-0">{f.name}</span>
                      <span className="text-[10px] text-cyan-300">{f.steps.length} steps</span>
                    </div>
                    <p className="text-rock-400">{f.description || `Flow inside ${d.name}`}</p>
                    <button
                      type="button"
                      onClick={() => onOpenDiagram(d.id, f.id)}
                      className="px-2.5 py-1 rounded bg-rock-800 hover:bg-rock-700 text-cyan-300 font-medium"
                    >
                      Play in diagram →
                    </button>
                  </div>
                ))
              )}
              {landscape.diagrams.every((d) => d.flows.length === 0) && (
                <div className="rounded-xl border border-rock-800 bg-rock-925 p-6 text-xs text-rock-400">
                  No flows yet. Create flows from the diagram editor or load the sample model.
                </div>
              )}
            </div>
          )}

          {section === 'dependencies' && (
            <div className="rounded-xl border border-rock-800 bg-rock-925 p-5 space-y-3 text-xs overflow-x-auto">
              {landscape.objects.length === 0 ? (
                <div className="text-rock-400">No dependencies to display yet.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-rock-400 border-b border-rock-800">
                      <th className="p-2">Object</th>
                      <th className="p-2">Depends on (Outgoing)</th>
                      <th className="p-2">Used by (Incoming)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rock-800/70">
                    {landscape.objects.map((o) => {
                      const out = landscape.connections
                        .filter((c) => c.sourceId === o.id)
                        .map((c) => landscape.objects.find((x) => x.id === c.targetId)?.name)
                        .filter(Boolean);
                      const inc = landscape.connections
                        .filter((c) => c.targetId === o.id)
                        .map((c) => landscape.objects.find((x) => x.id === c.sourceId)?.name)
                        .filter(Boolean);
                      return (
                        <tr key={o.id}>
                          <td className="p-2 font-medium text-rock-0">{o.name}</td>
                          <td className="p-2 text-cyan-300">{out.join(', ') || '—'}</td>
                          <td className="p-2 text-rock-300">{inc.join(', ') || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {section === 'drafts' && (
            <div className="space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newDraft.trim()) return;
                  onCreateDraft(newDraft.trim());
                  setNewDraft('');
                }}
                className="flex gap-2 max-w-md"
              >
                <input
                  value={newDraft}
                  onChange={(e) => setNewDraft(e.target.value)}
                  placeholder="New draft branch name..."
                  className="flex-1 rounded-lg bg-rock-925 border border-rock-800 px-3 py-2 text-rock-0 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg bg-rock-0 text-rock-950 font-semibold"
                >
                  Create draft
                </button>
              </form>
              <div className="space-y-2">
                {landscape.drafts.map((dr) => (
                  <div
                    key={dr.id}
                    className="rounded-xl border border-rock-800 bg-rock-925 p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-semibold text-rock-0">{dr.name}</div>
                      <div className="text-rock-400 mt-0.5">
                        {dr.author} · {dr.createdAt}
                      </div>
                    </div>
                    <select
                      value={dr.status}
                      onChange={(e) =>
                        onUpdateDraftStatus(dr.id, e.target.value as DraftRecord['status'])
                      }
                      className="rounded bg-rock-900 border border-rock-750 px-2 py-1 text-rock-100"
                    >
                      <option value="open">Open</option>
                      <option value="merged">Merged</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'adrs' && (
            <div className="space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newAdrTitle.trim()) return;
                  onCreateAdr(
                    newAdrTitle.trim(),
                    'Captured via landscape ADRs',
                    newAdrDecision.trim() || 'Decision documented'
                  );
                  setNewAdrTitle('');
                  setNewAdrDecision('');
                }}
                className="rounded-xl border border-rock-800 bg-rock-925 p-4 space-y-2"
              >
                <div className="font-semibold text-rock-0">New Decision Record (ADR)</div>
                <input
                  value={newAdrTitle}
                  onChange={(e) => setNewAdrTitle(e.target.value)}
                  placeholder="Title (e.g. ADR-002: Adopt PostgreSQL)"
                  className="w-full rounded-lg bg-rock-900 border border-rock-750 px-3 py-1.5 text-rock-0 focus:outline-none focus:border-cyan-400"
                />
                <input
                  value={newAdrDecision}
                  onChange={(e) => setNewAdrDecision(e.target.value)}
                  placeholder="Decision summary..."
                  className="w-full rounded-lg bg-rock-900 border border-rock-750 px-3 py-1.5 text-rock-0 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-rock-0 text-rock-950 font-semibold"
                >
                  Save ADR
                </button>
              </form>

              <div className="space-y-3">
                {landscape.adrs.map((adr) => (
                  <div
                    key={adr.id}
                    className="rounded-xl border border-rock-800 bg-rock-925 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-rock-0 text-sm">{adr.title}</span>
                      <select
                        value={adr.status}
                        onChange={(e) =>
                          onUpdateAdrStatus(adr.id, e.target.value as AdrRecord['status'])
                        }
                        className="rounded bg-rock-900 border border-rock-750 px-2 py-0.5 text-[11px] text-emerald-400"
                      >
                        <option value="proposed">Proposed</option>
                        <option value="accepted">Accepted</option>
                        <option value="superseded">Superseded</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                    <p className="text-rock-400">{adr.decision}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'teams' && (
            <div className="space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTeamName.trim()) return;
                  onCreateTeam(newTeamName.trim(), '#73e5f6');
                  setNewTeamName('');
                }}
                className="flex gap-2 max-w-md"
              >
                <input
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="New team name..."
                  className="flex-1 rounded-lg bg-rock-925 border border-rock-800 px-3 py-2 text-rock-0 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg bg-rock-0 text-rock-950 font-semibold"
                >
                  Add team
                </button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {landscape.teams.map((tm: TeamRecord) => {
                  const ownedCount = landscape.objects.filter((o) => o.teamId === tm.id).length;
                  return (
                    <div
                      key={tm.id}
                      className="rounded-xl border border-rock-800 bg-rock-925 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm" style={{ color: tm.color }}>
                          {tm.name}
                        </span>
                        <span className="text-[11px] text-rock-400">{ownedCount} objects</span>
                      </div>
                      <p className="text-rock-400">{tm.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'technologies' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              {techCounts.size === 0 ? (
                <div className="col-span-full rounded-xl border border-rock-800 bg-rock-925 p-6 text-rock-400">
                  No technologies tagged yet.
                </div>
              ) : (
                Array.from(techCounts.entries()).map(([tech, count]) => (
                  <div
                    key={tech}
                    className="rounded-xl border border-rock-800 bg-rock-925 p-4 flex items-center justify-between"
                  >
                    <span className="font-medium text-cyan-300">{tech}</span>
                    <span className="px-2 py-0.5 rounded bg-rock-800 text-rock-200 tabular-nums">
                      {count}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {section === 'history' && (
            <div className="rounded-xl border border-rock-800 bg-rock-925 divide-y divide-rock-800/70 text-xs">
              {landscape.history.map((h) => (
                <div key={h.id} className="px-4 py-3 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-semibold text-rock-0">{h.actor}</span>{' '}
                    <span className="text-rock-400">{h.action}</span>{' '}
                    <span className="text-cyan-300 font-medium">{h.target}</span>
                  </div>
                  <span className="text-rock-500 text-[11px] whitespace-nowrap">{h.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
