import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, Copy, ExternalLink, Search, X } from 'lucide-react';
import { TOOL_DOCS, type ToolDoc } from '../data/toolDocs';
import { N8nNodeIcon, type NodeVisualMeta } from './N8nSystemNode';

interface ToolDocsDrawerProps {
  open: boolean;
  initialSlug?: string | null;
  onOpen: () => void;
  onClose: () => void;
}

type GroupFilter = 'all' | 'system-design' | 'ai-ml' | 'dsa';

function docToVisualMeta(doc: ToolDoc): NodeVisualMeta {
  return {
    slug: doc.slug,
    name: doc.name,
    subtitle: doc.theory,
    category: doc.categoryLabel,
    group: doc.group,
    mode: doc.mode,
    inPort: doc.inputPort,
    outPort: doc.outputPort,
  };
}

export const ToolDocsDrawer: React.FC<ToolDocsDrawerProps> = ({
  open,
  initialSlug,
  onOpen,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<GroupFilter>('all');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [browseAll, setBrowseAll] = useState(true);
  const [copied, setCopied] = useState(false);

  // When opened for a specific node, show THAT node's individual document directly
  useEffect(() => {
    if (!open) return;
    if (initialSlug && TOOL_DOCS.some((d) => d.slug === initialSlug)) {
      setSelectedSlug(initialSlug);
      setBrowseAll(false);
    } else {
      setBrowseAll(true);
    }
    setCopied(false);
  }, [open, initialSlug]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const counts = useMemo(() => {
    return {
      all: TOOL_DOCS.length,
      sd: TOOL_DOCS.filter((d) => d.group === 'system-design').length,
      ai: TOOL_DOCS.filter((d) => d.group === 'ai-ml').length,
      dsa: TOOL_DOCS.filter((d) => d.group === 'dsa').length,
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOL_DOCS.filter((d) => {
      if (group !== 'all' && d.group !== group) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.slug.toLowerCase().includes(q) ||
        d.categoryLabel.toLowerCase().includes(q) ||
        d.theory.toLowerCase().includes(q)
      );
    });
  }, [query, group]);

  const activeDoc: ToolDoc =
    TOOL_DOCS.find((d) => d.slug === selectedSlug) ?? filtered[0] ?? TOOL_DOCS[0];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeDoc.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  // Compact right-edge side tab button when closed
  if (!open) {
    return (
      <button
        type="button"
        data-testid="docs-edge-tab"
        onClick={onOpen}
        className="fixed right-0 top-[calc(50%-56px)] -translate-y-1/2 z-40 py-3 px-2 rounded-l-xl bg-rock-925 hover:bg-rock-800 border border-r-0 border-rock-600 shadow-[0_4px_16px_rgba(0,0,0,0.12)] flex flex-col items-center gap-1.5 text-rock-200 hover:text-rock-0 transition group"
        title="Open Tool Document"
      >
        <BookOpen className="w-4 h-4 text-rock-200 group-hover:scale-110 transition-transform" />
        <span
          className="text-[11px] font-semibold tracking-wide"
          style={{ writingMode: 'vertical-rl' }}
        >
          Docs
        </span>
      </button>
    );
  }

  return (
    <div
      data-testid="tool-docs-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        data-testid="tool-docs-modal"
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          browseAll ? 'max-w-4xl h-[82vh] max-h-[680px]' : 'max-w-2xl max-h-[82vh]'
        } rounded-2xl border border-rock-750 bg-rock-925 shadow-2xl flex flex-col overflow-hidden transition-all`}
      >
        {/* Header */}
        <div className="px-5 py-3 border-b border-rock-750 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {!browseAll ? (
              <button
                type="button"
                onClick={() => setBrowseAll(true)}
                className="h-8 px-2.5 rounded-lg border border-rock-750 hover:bg-rock-800 text-xs font-medium text-rock-200 hover:text-rock-0 flex items-center gap-1.5 transition shrink-0"
                title="Browse all tool docs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Docs</span>
              </button>
            ) : (
              <div className="h-8 w-8 rounded-lg bg-n8n-400/20 border border-n8n-600/50 dark:border-n8n-400/40 flex items-center justify-center text-n8n-300 shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-sm font-bold text-rock-0 truncate">
                {browseAll ? (
                  <>
                    Tool Documentation{' '}
                    <span className="text-rock-400 font-medium">({counts.all})</span>
                  </>
                ) : (
                  activeDoc.name
                )}
              </div>
              <div className="text-[11px] text-rock-400 truncate">
                {browseAll
                  ? 'Select any tool to open its individual document'
                  : `${activeDoc.categoryLabel} · ${activeDoc.mode === 'executable' ? 'Executable' : 'Design Only'}`}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-rock-800 flex items-center justify-center text-rock-400 hover:text-rock-0 transition shrink-0"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {browseAll ? (
          /* Simple searchable list of all individual docs */
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="px-5 py-3 border-b border-rock-800 flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-rock-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search any tool (e.g. Redis, API Gateway, RAG, Dijkstra)..."
                  className="w-full h-9 pl-9 pr-3 rounded-lg bg-rock-900 border border-rock-750 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-400"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', `All (${counts.all})`],
                    ['system-design', `Sys (${counts.sd})`],
                    ['ai-ml', `AI/ML (${counts.ai})`],
                    ['dsa', `DSA (${counts.dsa})`],
                  ] as [GroupFilter, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setGroup(key)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                      group === key
                        ? 'bg-n8n-400/20 border-n8n-600/60 dark:border-n8n-400 text-n8n-300'
                        : 'bg-rock-900 border-rock-800 text-rock-400 hover:text-rock-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {filtered.length === 0 ? (
                <div className="text-xs text-rock-500 text-center py-12">No matching tools found</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filtered.map((doc) => (
                    <button
                      key={doc.slug}
                      type="button"
                      onClick={() => {
                        setSelectedSlug(doc.slug);
                        setBrowseAll(false);
                        setCopied(false);
                      }}
                      style={{ contentVisibility: 'auto', containIntrinsicSize: '260px 64px' }}
                      className="p-2.5 rounded-xl border border-rock-750 bg-rock-900 hover:border-n8n-400/60 hover:bg-rock-850 text-left flex items-center gap-3 transition"
                    >
                      {/* Exact same main-screen animated N8n icon */}
                      <N8nNodeIcon meta={docToVisualMeta(doc)} size="sm" state="active" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-rock-0 truncate">{doc.name}</div>
                        <div className="mt-0.5 text-[10px] text-rock-400 truncate">
                          {doc.categoryLabel}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Clean Individual Tool Document Sheet */
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-5">
              {/* Tool Header with EXACT main-screen animated SVG icon */}
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-2xl bg-rock-950 border border-rock-750 shadow-sm shrink-0">
                  <N8nNodeIcon meta={docToVisualMeta(activeDoc)} size="lg" state="active" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-rock-0 leading-tight">
                    {activeDoc.name}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded-md bg-rock-850 border border-rock-750 text-rock-200 font-semibold">
                      {activeDoc.categoryLabel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold ${
                        activeDoc.mode === 'executable'
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-rock-800 text-rock-400'
                      }`}
                    >
                      {activeDoc.mode === 'executable' ? 'Executable (SIM)' : 'Design Only'}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-rock-900 border border-rock-750 font-mono text-rock-300">
                      {activeDoc.inputPort} → {activeDoc.outputPort}
                    </span>
                  </div>
                </div>
              </div>

              {/* Overview */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-rock-400">
                  Overview
                </h3>
                <p className="text-sm text-rock-100 leading-relaxed">{activeDoc.theory}</p>
              </div>

              {/* Real-World Uses */}
              <div className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-rock-400">
                  Real-World Uses
                </h3>
                <ul className="space-y-1.5 text-sm text-rock-200">
                  {activeDoc.realWorld.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-n8n-400 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Code Example */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-rock-400">
                    Example Code
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="text-[11px] font-medium text-rock-300 hover:text-rock-0 flex items-center gap-1 px-2 py-1 rounded hover:bg-rock-800 transition"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="rounded-xl bg-[#0f172a] border border-rock-750 p-4 text-xs font-mono text-[#e2e8f0] overflow-x-auto leading-relaxed">
                  <code>{activeDoc.code}</code>
                </pre>
              </div>

              {/* Official Website / Documentation Link */}
              <div className="pt-2 border-t border-rock-800 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-xs text-rock-400">
                  Learn more from the official documentation:
                </div>
                <a
                  href={activeDoc.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-xs font-bold transition shadow-sm"
                >
                  <span>{activeDoc.officialLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
