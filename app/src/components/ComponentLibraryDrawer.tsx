import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Pause, Play, Search, TriangleAlert, X } from 'lucide-react';
import { loadSvgManifest, type SvgRegistryEntry } from '../data/svgRegistry';
import type { SvgRuntimeState } from '../types';
import { N8nNodeIcon } from './N8nSystemNode';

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
      className="fixed right-0 top-14 bottom-0 z-30 w-[380px] max-w-[calc(100vw-56px)] border-l border-rock-750 bg-rock-925 shadow-2xl flex flex-col overflow-hidden"
    >
      {/* n8n "What happens next?" Drawer Header */}
      <div className="px-4 py-3.5 border-b border-rock-750 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[15px] font-semibold text-rock-0 leading-tight">
            What happens next?
          </div>
          <div className="text-[11px] text-rock-400 mt-0.5">
            {nodes.length || 242} nodes · Drag or click to add ({svgNodeCount} placed)
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-7 w-7 rounded-md hover:bg-rock-800 flex items-center justify-center text-rock-400 hover:text-rock-0 transition"
          title="Close nodes panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search & Filters */}
      <div className="p-3.5 space-y-2.5 border-b border-rock-750">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-rock-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search nodes..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-rock-950 border border-rock-700 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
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
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${
                group === k
                  ? 'bg-n8n-400/10 border-n8n-400 text-n8n-300'
                  : 'bg-rock-900 border-rock-750 text-rock-300 hover:text-rock-0 hover:bg-rock-800'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          {[
            ['all', 'All Modes'],
            ['executable', 'Executable (Sim)'],
            ['design_only', 'Design Only'],
          ].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setModeFilter(k as typeof modeFilter)}
              className={`flex-1 py-1 rounded-md text-[10px] font-semibold border transition ${
                modeFilter === k
                  ? 'bg-rock-800 border-rock-600 text-rock-0'
                  : 'bg-transparent border-rock-750 text-rock-400 hover:text-rock-200'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Global Simulation State Strip */}
      <div className="px-3.5 py-2.5 border-b border-rock-750 bg-rock-950 space-y-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSetAllStates('active')}
            className="flex-1 h-7 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-600/35 text-[#15803d] dark:text-[#4ade80] text-[10px] font-semibold flex items-center justify-center gap-1 transition"
          >
            <Play className="w-3 h-3" /> Active
          </button>
          <button
            type="button"
            onClick={() => onSetAllStates('off')}
            className="flex-1 h-7 rounded-md bg-rock-925 hover:bg-rock-800 border border-rock-700 text-rock-300 text-[10px] font-semibold flex items-center justify-center gap-1 transition"
          >
            <Pause className="w-3 h-3" /> Pause Off
          </button>
          <button
            type="button"
            onClick={() => onSetAllStates('error')}
            className="flex-1 h-7 rounded-md bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-[#b91c1c] dark:text-[#fca5a5] text-[10px] font-semibold flex items-center justify-center gap-1 transition"
          >
            <TriangleAlert className="w-3 h-3" /> Error
          </button>
        </div>

        {validationErrors.length > 0 && (
          <div className="rounded-md bg-red-500/10 border border-red-500/35 px-2.5 py-1.5 text-[10px] text-red-600 space-y-0.5 max-h-16 overflow-y-auto">
            {validationErrors.slice(0, 3).map((e) => (
              <div key={e.id}>• {e.message}</div>
            ))}
          </div>
        )}
      </div>

      {/* Authentic n8n Horizontal Node Picker List */}
      <div className="flex-1 overflow-y-auto divide-y divide-rock-750/70">
        {error && <div className="text-xs text-red-500 p-4">{error}</div>}
        {!error && nodes.length === 0 && (
          <div className="text-xs text-rock-400 p-6 text-center">Loading nodes…</div>
        )}

        {filtered.map((n) => (
          <div
            key={n.slug}
            role="button"
            tabIndex={0}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/x-sds-svg-node', JSON.stringify(n));
              e.dataTransfer.setData('text/plain', n.slug);
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onClick={() => onAddNode(n)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onAddNode(n);
              }
            }}
            className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left bg-rock-925 hover:bg-rock-950 transition-colors group cursor-grab active:cursor-grabbing select-none"
            style={{ contentVisibility: 'auto', containIntrinsicSize: '340px 58px' }}
            title={`${n.name} (${n.mode}) — drag onto canvas or click to add`}
          >
            <N8nNodeIcon
              size="sm"
              meta={{
                slug: n.slug,
                name: n.name,
                subtitle: n.subtitle,
                category: n.categoryLabel,
                group: n.group,
                accent: n.accent,
                mode: n.mode,
              }}
            />

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[12.5px] font-semibold text-rock-0 truncate group-hover:text-n8n-300 transition-colors">
                  {n.name}
                </span>
                <span
                  className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                    n.mode === 'executable'
                      ? 'bg-emerald-500/15 text-[#15803d] dark:text-[#4ade80]'
                      : 'bg-rock-800 text-rock-400'
                  }`}
                >
                  {n.mode === 'executable' ? 'SIM' : 'SPEC'}
                </span>
              </div>
              <div className="text-[11px] text-rock-400 truncate mt-0.5">
                {n.subtitle || n.categoryLabel}
              </div>
            </div>

            <ChevronRight className="w-4 h-4 text-rock-500 group-hover:text-n8n-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </div>
        ))}

        {nodes.length > 0 && filtered.length === 0 && (
          <div className="text-xs text-rock-500 text-center py-8">
            No matching nodes found.
          </div>
        )}
      </div>
    </aside>
  );
};
