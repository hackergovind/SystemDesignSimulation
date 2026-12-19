import React, { useState } from 'react';
import { Check, Copy, Download, Keyboard, Link2, Search, Sparkles, Terminal, X } from 'lucide-react';
import { Diagram, LandscapeState, ModelObject } from '../types';

export const SearchModal: React.FC<{
  open: boolean;
  landscape: LandscapeState;
  onClose: () => void;
  onSelectObject: (obj: ModelObject) => void;
  onOpenDiagram: (id: string) => void;
}> = ({ open, landscape, onClose, onSelectObject, onOpenDiagram }) => {
  const [query, setQuery] = useState('');
  if (!open) return null;
  const q = query.toLowerCase();

  const matchingDiagrams = landscape.diagrams.filter((d) => d.name.toLowerCase().includes(q));
  const matchingObjects = landscape.objects.filter(
    (o) =>
      o.name.toLowerCase().includes(q) ||
      o.kind.toLowerCase().includes(q) ||
      o.tags.some((t) => t.toLowerCase().includes(q)) ||
      o.technology.some((t) => t.toLowerCase().includes(q))
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-start justify-center pt-24 px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-rock-750 bg-rock-925 shadow-2xl overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-rock-800 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-rock-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search diagrams, systems, apps, tags, tech..."
            className="flex-1 bg-transparent text-sm text-rock-0 placeholder:text-rock-500 focus:outline-none"
          />
          <button type="button" onClick={onClose} className="text-rock-400 hover:text-rock-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2 space-y-3 text-xs">
          <div>
            <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-rock-500">
              Diagrams ({matchingDiagrams.length})
            </div>
            {matchingDiagrams.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  onOpenDiagram(d.id);
                  onClose();
                }}
                className="w-full px-3 py-2 rounded-lg hover:bg-rock-800 text-left flex items-center justify-between"
              >
                <span className="font-medium text-rock-100">{d.name}</span>
                <span className="text-[10px] text-cyan-300">L{d.level}</span>
              </button>
            ))}
          </div>

          <div>
            <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-rock-500">
              Model objects ({matchingObjects.length})
            </div>
            {matchingObjects.length === 0 ? (
              <div className="px-3 py-2 text-rock-500">No matching objects</div>
            ) : (
              matchingObjects.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    onSelectObject(o);
                    onClose();
                  }}
                  className="w-full px-3 py-2 rounded-lg hover:bg-rock-800 text-left flex items-center justify-between"
                >
                  <span className="font-medium text-rock-100">{o.name}</span>
                  <span className="text-[10px] text-rock-400 uppercase">{o.kind}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ShareModal: React.FC<{
  open: boolean;
  diagram: Diagram;
  onClose: () => void;
}> = ({ open, diagram, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [publicLink, setPublicLink] = useState(false);
  if (!open) return null;

  const url = `${window.location.origin}/landscapes/blogwoman/diagrams/${diagram.id}`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-rock-750 bg-rock-925 shadow-2xl p-5 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-rock-0">
            <Link2 className="w-4 h-4 text-cyan-300" />
            <span>Share "{diagram.name}"</span>
          </div>
          <button type="button" onClick={onClose} className="text-rock-400 hover:text-rock-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <label className="flex items-center justify-between p-3 rounded-lg bg-rock-900 border border-rock-800 cursor-pointer">
          <div>
            <div className="font-medium text-rock-100">Public read-only link</div>
            <div className="text-[11px] text-rock-400">Anyone with the link can view this diagram</div>
          </div>
          <input
            type="checkbox"
            checked={publicLink}
            onChange={(e) => setPublicLink(e.target.checked)}
            className="accent-cyan-400 h-4 w-4"
          />
        </label>

        <div className="flex gap-2">
          <input
            readOnly
            value={url}
            className="flex-1 rounded-lg bg-rock-900 border border-rock-750 px-2.5 py-2 text-rock-300 font-mono text-[11px]"
          />
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(url).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="px-3 py-2 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-white font-semibold flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const ExportModal: React.FC<{
  open: boolean;
  diagram: Diagram;
  onClose: () => void;
  onExportJson: () => void;
  onExportSvg: () => void;
}> = ({ open, diagram, onClose, onExportJson, onExportSvg }) => {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-rock-750 bg-rock-925 shadow-2xl p-5 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-rock-0">
            <Download className="w-4 h-4 text-cyan-300" />
            <span>Export "{diagram.name}"</span>
          </div>
          <button type="button" onClick={onClose} className="text-rock-400 hover:text-rock-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              onExportJson();
              onClose();
            }}
            className="w-full p-3 rounded-lg bg-rock-900 hover:bg-rock-800 border border-rock-750 text-left transition"
          >
            <div className="font-semibold text-rock-0">Landscape & Diagram JSON</div>
            <div className="text-[11px] text-rock-400 mt-0.5">
              Full model objects, connections, flows, ADRs, and placements.
            </div>
          </button>
          <button
            type="button"
            onClick={() => {
              onExportSvg();
              onClose();
            }}
            className="w-full p-3 rounded-lg bg-rock-900 hover:bg-rock-800 border border-rock-750 text-left transition"
          >
            <div className="font-semibold text-rock-0">Vector Diagram (SVG)</div>
            <div className="text-[11px] text-rock-400 mt-0.5">
              Crisp scalable export of the current C4 diagram view.
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export const ShortcutsModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;
  const rows = [
    ['Ctrl + K', 'Global search across diagrams & model'],
    ['Ctrl + Z', 'Undo last edit'],
    ['Ctrl + Shift + Z', 'Redo edit'],
    ['Delete / Backspace', 'Remove selected object or connection'],
    ['Double-click canvas', 'Add new System object'],
    ['Right-click', 'Open context menu'],
    ['Esc', 'Close dialogs / exit comment mode'],
  ];
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-rock-750 bg-rock-925 shadow-2xl p-5 space-y-3 text-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-rock-0">
            <Keyboard className="w-4 h-4 text-cyan-300" />
            <span>Keyboard shortcuts</span>
          </div>
          <button type="button" onClick={onClose} className="text-rock-400 hover:text-rock-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="divide-y divide-rock-800">
          {rows.map(([key, desc]) => (
            <div key={key} className="py-2 flex items-center justify-between gap-4">
              <span className="text-rock-300">{desc}</span>
              <kbd className="px-2 py-0.5 rounded bg-rock-800 border border-rock-700 font-mono text-[10px] text-cyan-300 whitespace-nowrap">
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const McpModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!open) return null;
  const snippet = `{
  "mcpServers": {
    "icepanel-local": {
      "command": "npx",
      "args": ["-y", "@icepanel/mcp-server", "--landscape", "blogwoman"]
    }
  }
}`;
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-rock-750 bg-rock-925 shadow-2xl p-5 space-y-3 text-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-rock-0">
            <Terminal className="w-4 h-4 text-cyan-300" />
            <span>Connect AI (MCP)</span>
          </div>
          <button type="button" onClick={onClose} className="text-rock-400 hover:text-rock-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-rock-400">
          Add this snippet to your MCP client configuration to let AI agents query your C4 model:
        </p>
        <pre className="p-3 rounded-lg bg-rock-950 border border-rock-800 text-[11px] font-mono text-cyan-200 overflow-x-auto">
          {snippet}
        </pre>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(snippet).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="px-3 py-1.5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-white font-semibold flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy JSON'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const PromptModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
  onLoadSample: () => void;
}> = ({ open, onClose, onSubmit, onLoadSample }) => {
  const [text, setText] = useState('');
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end justify-center pb-20 px-4"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onSubmit(text.trim());
          setText('');
          onClose();
        }}
        className="w-full max-w-lg rounded-xl border border-rock-750 bg-rock-925 shadow-2xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-rock-0">
            <Sparkles className="w-4 h-4 text-cyan-300" />
            <span>Prompt C4 Object</span>
          </div>
          <button type="button" onClick={onClose} className="text-rock-400 hover:text-rock-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <input
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Describe a system, API, database, or person to add..."
          className="w-full rounded-lg bg-rock-900 border border-rock-750 px-3 py-2 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-cyan-400"
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onLoadSample();
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg bg-rock-800 hover:bg-rock-700 text-xs text-cyan-300"
          >
            Generate Blogwoman sample
          </button>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-xs font-semibold text-white"
          >
            Add to canvas
          </button>
        </div>
      </form>
    </div>
  );
};
