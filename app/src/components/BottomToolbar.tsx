import React, { useState } from 'react';
import {
  ChevronDown,
  Layers,
  Maximize2,
  MessageSquarePlus,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { OBJECT_KINDS } from '../data/catalog';
import { ObjectKind } from '../types';

interface BottomToolbarProps {
  zoom: number;
  commentMode: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onAddObject: (kind: ObjectKind) => void;
  onOpenPrompt: () => void;
  onToggleCommentMode: () => void;
  libraryOpen: boolean;
  onToggleLibrary: () => void;
  validationErrorCount: number;
}

export const BottomToolbar: React.FC<BottomToolbarProps> = ({
  zoom,
  commentMode,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onAddObject,
  onOpenPrompt,
  onToggleCommentMode,
  libraryOpen,
  onToggleLibrary,
  validationErrorCount,
}) => {
  const [addOpen, setAddOpen] = useState(false);

  const l1 = OBJECT_KINDS.filter((k) => k.level === 1);
  const l2 = OBJECT_KINDS.filter((k) => k.level === 2);
  const l3 = OBJECT_KINDS.filter((k) => k.level === 3);

  return (
    <>
      {/* Bottom-Left Zoom Controls */}
      <div
        data-testid="diagram-zoom-controls"
        className="fixed left-2 bottom-2 z-30 h-[34px] px-2 rounded-lg bg-rock-925/90 border border-rock-750 backdrop-blur-[4px] shadow-lg flex items-center gap-1.5"
      >
        <button
          type="button"
          data-testid="diagram-zoom-out"
          onClick={onZoomOut}
          className="h-6 w-6 rounded flex items-center justify-center text-rock-200 hover:bg-rock-800 hover:text-rock-0 transition"
          title="Zoom out"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span
          data-testid="diagram-zoom-level"
          className="text-xs font-medium tabular-nums text-rock-150 min-w-[38px] text-center"
        >
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          data-testid="diagram-zoom-in"
          onClick={onZoomIn}
          className="h-6 w-6 rounded flex items-center justify-center text-rock-200 hover:bg-rock-800 hover:text-rock-0 transition"
          title="Zoom in"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <div className="h-3.5 border-r border-rock-750 mx-0.5" />
        <button
          type="button"
          data-testid="diagram-zoom-reset"
          onClick={onZoomReset}
          className="h-6 w-6 rounded flex items-center justify-center text-rock-200 hover:bg-rock-800 hover:text-rock-0 transition"
          title="Reset zoom & center"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom-Center Editor Toolbar */}
      <div
        data-testid="editor-toolbar"
        className="fixed left-1/2 -translate-x-1/2 bottom-2 z-30 h-[50px] p-2 rounded-xl bg-rock-925/90 border border-rock-750 backdrop-blur-[4px] shadow-2xl flex items-center gap-1.5"
      >
        <div className="relative">
          <button
            type="button"
            data-testid="editor-toolbar-add"
            onClick={() => setAddOpen((v) => !v)}
            className="h-8 px-3 rounded-lg bg-rock-0 hover:bg-rock-150 text-rock-950 text-xs font-semibold flex items-center gap-1.5 transition shadow"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add</span>
          </button>

          {addOpen && (
            <div className="absolute left-0 bottom-12 w-72 rounded-xl border border-rock-750 bg-rock-925 shadow-2xl p-3 z-40 space-y-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-rock-400 mb-1.5">
                  New level 1 object
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {l1.map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      onClick={() => {
                        onAddObject(item.kind);
                        setAddOpen(false);
                      }}
                      className="px-2.5 py-1.5 rounded-md bg-rock-900 hover:bg-rock-800 border border-rock-800 text-left text-xs text-rock-100 flex items-center gap-2 transition"
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-rock-400 mb-1.5">
                  New level 2 object
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {l2.map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      onClick={() => {
                        onAddObject(item.kind);
                        setAddOpen(false);
                      }}
                      className="px-2.5 py-1.5 rounded-md bg-rock-900 hover:bg-rock-800 border border-rock-800 text-left text-xs text-rock-100 flex items-center gap-2 transition"
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-rock-400 mb-1.5">
                  New level 3 object
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {l3.map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      onClick={() => {
                        onAddObject(item.kind);
                        setAddOpen(false);
                      }}
                      className="px-2.5 py-1.5 rounded-md bg-rock-900 hover:bg-rock-800 border border-rock-800 text-left text-xs text-rock-100 flex items-center gap-2 transition"
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          data-testid="editor-toolbar-library"
          onClick={onToggleLibrary}
          className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border ${
            libraryOpen
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
              : 'bg-rock-900 border-rock-750 text-rock-100 hover:bg-rock-800'
          }`}
          title="Open 242 SVG Node Library (System Design, DSA, AI/ML)"
        >
          <Layers className="w-3.5 h-3.5 text-cyan-300" />
          <span>Library (242)</span>
        </button>

        <button
          type="button"
          data-testid="prompt-edit-activator"
          onClick={onOpenPrompt}
          className="h-8 px-3 rounded-lg hover:bg-rock-800 text-xs font-medium text-rock-100 flex items-center gap-1.5 transition"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
          <span>Prompt</span>
        </button>

        <div
          className={`h-7 px-2 rounded-md text-[10px] font-bold flex items-center gap-1 border ${
            validationErrorCount === 0
              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
              : 'bg-red-500/15 border-red-500/40 text-red-300'
          }`}
          title="Live Graph Validator (port compatibility & cycles)"
        >
          {validationErrorCount === 0 ? (
            <>
              <ShieldCheck className="w-3 h-3" />
              <span>Valid</span>
            </>
          ) : (
            <>
              <TriangleAlert className="w-3 h-3" />
              <span>{validationErrorCount} Err</span>
            </>
          )}
        </div>

        <div className="h-4 border-r border-rock-750/70 mx-0.5" />

        <button
          type="button"
          data-testid="editor-toolbar-comment"
          onClick={onToggleCommentMode}
          className={`h-8 px-2 rounded-lg flex items-center gap-1 transition ${
            commentMode
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50'
              : 'text-rock-200 hover:bg-rock-800 hover:text-rock-0'
          }`}
          title="Add comment pin to canvas"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <ChevronDown className="w-2.5 h-2.5 text-rock-400" />
        </button>
      </div>
    </>
  );
};
