import React, { useEffect, useMemo, useState } from 'react';
import { Layers, Pause, Play, Search, TriangleAlert, X } from 'lucide-react';
import { loadSvgManifest, type SvgRegistryEntry } from '../data/svgRegistry';
import type { SvgRuntimeState } from '../types';

interface ComponentLibraryDrawerProps {
  open: boolean;
  onClose: () => void;
  onAddNode: (entry: SvgRegistryEntry) => void;
  onSetAllStates: (state: SvgRuntimeState) => void;
  validationErrors: { id: string; message: string }[];
  svgNodeCount: number;
}

export const ComponentLibraryDrawer: React.FC<ComponentLibraryDrawerProps> = ({
  open,
  onClose,
  onAddNode,
  onSetAllStates,
  validationErrors,
  svgNodeCount,
}) => {
  const [nodes, setNodes] = useState<SvgRegistryEntry[]>([]);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'all' | 'system-design' | 'dsa' | 'ai-ml'>('all');
  const [modeFilter, setModeFilter] = useState<'all' | 'executable' | 'design_only'>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || nodes.length > 0) return;
    loadSvgManifest()
      .then((m) => setNodes(m.nodes))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load registry'));
  }, [open, nodes.length]);

  const counts = useMemo(() => {
    return {
      all: nodes.length,
      sd: nodes.filter((n) => n.group === 'system-design').length,
      dsa: nodes.filter((n) => n.group === 'dsa').length,
      ai: nodes.filter((n) => n.group === 'ai-ml').length,
    };
  }, [nodes]);

  const filtered = useMemo(() => {
    const t = query.trim().toLowerCase();
    return nodes.filter((n) => {
      if (group !== 'all' && n.group !== group) return false;
      if (modeFilter !== 'all' && n.mode !== modeFilter) return false;
      if (!t) return true;
      return (
        n.name.toLowerCase().includes(t) ||
        n.slug.toLowerCase().includes(t) ||
        n.categoryLabel.toLowerCase().includes(t) ||
        n.subtitle.toLowerCase().includes(t) ||
        n.ports.inputs.some((p) => p.dataType.includes(t)) ||
        n.ports.outputs.some((p) => p.dataType.includes(t))
      );
    });
  }, [nodes, query, group, modeFilter]);

  if (!open) return null;

  return (
    <aside
      data-testid="component-library-drawer"
      className="fixed left-3 top-[62px] bottom-[68px] z-30 w-[400px] max-w-[calc(100vw-24px)] rounded-xl border border-rock-750 bg-rock-925 shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-3.5 py-3 border-b border-rock-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-7 w-7 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-rock-0 truncate">
              242 SVG Node Library
            </div>
            <div className="text-[10px] text-rock-400">
              Click any node to place on canvas ({svgNodeCount} placed)
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-7 w-7 rounded-md hover:bg-rock-800 flex items-center justify-center text-rock-400 hover:text-rock-0"
          title="Close library"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Live global SVG state controls + validator */}
      <div className="px-3 py-2 border-b border-rock-800/80 bg-rock-950/50 space-y-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSetAllStates('active')}
            className="flex-1 h-7 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-[10px] font-semibold flex items-center justify-center gap-1 transition"
          >
            <Play className="w-3 h-3" /> Active
          </button>
          <button
            type="button"
            onClick={() => onSetAllStates('off')}
            className="flex-1 h-7 rounded-md bg-rock-800 hover:bg-rock-750 border border-rock-700 text-rock-300 text-[10px] font-semibold flex items-center justify-center gap-1 transition"
          >
            <Pause className="w-3 h-3" /> Pause Off
          </button>
          <button
            type="button"
            onClick={() => onSetAllStates('error')}
            className="flex-1 h-7 rounded-md bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-[10px] font-semibold flex items-center justify-center gap-1 transition"
          >
            <TriangleAlert className="w-3 h-3" /> Error
          </button>
        </div>

        {validationErrors.length > 0 && (
          <div className="rounded-md bg-red-500/10 border border-red-500/35 px-2.5 py-1.5 text-[10px] text-red-300 space-y-0.5 max-h-16 overflow-y-auto">
            {validationErrors.slice(0, 3).map((e) => (
              <div key={e.id}>• {e.message}</div>
            ))}
          </div>
        )}
      </div>

      {/* Search & Filters */}
      <div className="p-3 space-y-2 border-b border-rock-800">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-rock-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search node, port (tensor, http, rag)..."
            className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-rock-900 border border-rock-750 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {[
            ['all', `All (${counts.all || 242})`],
            ['system-design', `Sys (${counts.sd || 54})`],
            ['dsa', `DSA (${counts.dsa || 20})`],
            ['ai-ml', `AI/ML (${counts.ai || 168})`],
          ].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setGroup(k as typeof group)}
              className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition ${
                group === k
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-rock-900 border-rock-800 text-rock-400 hover:text-rock-100'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          {[
            ['all', 'All Modes'],
            ['executable', 'Executable (Sim)'],
            ['design_only', 'Design Only'],
          ].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setModeFilter(k as typeof modeFilter)}
              className={`flex-1 py-0.5 rounded text-[9.5px] font-semibold border transition ${
                modeFilter === k
                  ? 'bg-rock-800 border-rock-600 text-rock-100'
                  : 'bg-transparent border-rock-850 text-rock-500 hover:text-rock-300'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Node Grid */}
      <div className="flex-1 overflow-y-auto p-2.5">
        {error && <div className="text-xs text-red-400 p-3">{error}</div>}
        {!error && nodes.length === 0 && (
          <div className="text-xs text-rock-400 p-6 text-center">Loading 242 SVGs…</div>
        )}
        <div className="grid grid-cols-2 gap-2">
          {filtered.map((n) => (
            <button
              key={n.slug}
              type="button"
              onClick={() => onAddNode(n)}
              className="group text-left rounded-lg border border-rock-800 bg-rock-900/70 hover:border-cyan-400/70 hover:bg-rock-850 p-1.5 transition-colors"
              style={{ contentVisibility: 'auto', containIntrinsicSize: '180px 145px', contain: 'layout style paint' }}
              title={`${n.name} (${n.mode}) — click to add`}
            >
              <div className="w-full aspect-[240/160] rounded overflow-hidden bg-rock-950">
                <img
                  src={`/svgs/${n.file}?v=6`}
                  alt={n.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain block"
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
                <span className="text-[11px] font-semibold text-rock-0 truncate">
                  {n.name}
                </span>
                <span
                  className={`text-[8px] font-bold px-1 rounded shrink-0 ${
                    n.mode === 'executable'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rock-800 text-rock-400'
                  }`}
                >
                  {n.mode === 'executable' ? 'SIM' : 'SPEC'}
                </span>
              </div>
            </button>
          ))}
        </div>
        {nodes.length > 0 && filtered.length === 0 && (
          <div className="text-xs text-rock-500 text-center py-8">
            No matching nodes found.
          </div>
        )}
      </div>
    </aside>
  );
};
