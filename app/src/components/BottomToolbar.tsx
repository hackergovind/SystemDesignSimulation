import React, { useState } from 'react';
import {
  FlaskConical,
  Layers,
  Maximize2,
  MessageSquarePlus,
  Minus,
  Plus,
  Sparkles,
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
  onExecuteWorkflow?: () => void;
  simLabOpen?: boolean;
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
  onExecuteWorkflow,
  simLabOpen = false,
}) => {
  const [addOpen, setAddOpen] = useState(false);

  const l1 = OBJECT_KINDS.filter((k) => k.level === 1);
  const l2 = OBJECT_KINDS.filter((k) => k.level === 2);
  const l3 = OBJECT_KINDS.filter((k) => k.level === 3);

  return (
    <>
      {/* n8n Signature Top-Right Floating "+" Nodes Creator Button */}
      {!libraryOpen && (
        <div className="fixed right-4 top-[72px] z-20 flex flex-col gap-2">
          <button
            type="button"
            data-testid="editor-toolbar-library"
            onClick={onToggleLibrary}
            className="h-10 w-10 rounded-lg bg-rock-925 hover:bg-rock-800 border border-rock-600 text-rock-200 hover:text-rock-0 flex items-center justify-center shadow-sm transition"
            title="Open Nodes Panel (242 SVGs)"
          >
            <Plus className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenPrompt}
            className="h-10 w-10 rounded-lg bg-rock-925 hover:bg-rock-800 border border-rock-600 text-n8n-400 flex items-center justify-center shadow-sm transition"
            title="Prompt AI to add node"
          >
            <Sparkles className="w-4 h-4" />
          </button>

          <button
            type="button"
            data-testid="editor-toolbar-comment"
            onClick={onToggleCommentMode}
            className={`h-10 w-10 rounded-lg border flex items-center justify-center shadow-lg transition ${
              commentMode
                ? 'bg-n8n-400/20 border-n8n-400 text-n8n-300'
                : 'bg-rock-925 hover:bg-rock-800 border-rock-600 text-rock-200'
            }`}
            title="Add sticky note / comment"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* n8n-style Bottom-Left Square Canvas Zoom Controls */}
      {!simLabOpen && (
      <div
        data-testid="diagram-zoom-controls"
        className="fixed left-[72px] bottom-4 z-30 flex items-center gap-1.5"
      >
        <button
          type="button"
          data-testid="diagram-zoom-reset"
          onClick={onZoomReset}
          className="h-9 w-9 rounded-lg bg-rock-925 hover:bg-rock-800 border border-rock-600 text-rock-200 hover:text-rock-0 flex items-center justify-center shadow-sm transition"
          title="Zoom to fit & center"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          data-testid="diagram-zoom-in"
          onClick={onZoomIn}
          className="h-9 w-9 rounded-lg bg-rock-925 hover:bg-rock-800 border border-rock-600 text-rock-200 hover:text-rock-0 flex items-center justify-center shadow-sm transition"
          title="Zoom in"
        >
          <Plus className="w-4 h-4" />
        </button>

        <span
          data-testid="diagram-zoom-level"
          className="h-9 px-2.5 rounded-lg bg-rock-925 border border-rock-750 text-xs font-medium tabular-nums text-rock-200 flex items-center justify-center min-w-[48px]"
        >
          {Math.round(zoom * 100)}%
        </span>

        <button
          type="button"
          data-testid="diagram-zoom-out"
          onClick={onZoomOut}
          className="h-9 w-9 rounded-lg bg-rock-925 hover:bg-rock-800 border border-rock-600 text-rock-200 hover:text-rock-0 flex items-center justify-center shadow-sm transition"
          title="Zoom out"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>
      )}

      {/* n8n Signature Bottom-Center Action Pill ("Test workflow" + Add) */}
      {!simLabOpen && (
      <div
        data-testid="editor-toolbar"
        className="fixed left-[calc(50%+28px)] -translate-x-1/2 bottom-4 z-30 flex items-center gap-2"
      >
        <div className="relative">
          <button
            type="button"
            data-testid="editor-toolbar-add"
            onClick={() => setAddOpen((v) => !v)}
            className="h-10 px-3.5 rounded-lg bg-rock-925 hover:bg-rock-800 border border-rock-600 text-rock-100 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add object</span>
          </button>

          {addOpen && (
            <div className="absolute left-0 bottom-12 w-72 rounded-xl border border-rock-700 bg-rock-925 shadow-2xl p-3 z-40 space-y-3">
              {[
                { label: 'Level 1 — Context', items: l1 },
                { label: 'Level 2 — Services', items: l2 },
                { label: 'Level 3 — Components', items: l3 },
              ].map((sec) => (
                <div key={sec.label}>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-rock-400 mb-1.5">
                    {sec.label}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {sec.items.map((item) => (
                      <button
                        key={item.kind}
                        type="button"
                        onClick={() => {
                          onAddObject(item.kind);
                          setAddOpen(false);
                        }}
                        className="px-2.5 py-1.5 rounded-md bg-rock-900 hover:bg-rock-800 border border-rock-750 text-left text-xs text-rock-100 flex items-center gap-2 transition"
                      >
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.accent }}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Iconic n8n Coral "Execute workflow" CTA */}
        <button
          type="button"
          onClick={onExecuteWorkflow}
          className={`h-10 px-5 rounded-lg text-[13px] font-semibold flex items-center gap-2 shadow-lg transition ${
            validationErrorCount > 0
              ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20'
              : 'bg-n8n-400 hover:bg-n8n-500 text-neutral-900 shadow-n8n-400/25'
          }`}
          title="Activate & simulate workflow nodes"
        >
          <FlaskConical className="w-4 h-4" />
          <span>
            {validationErrorCount > 0
              ? `Test (${validationErrorCount} errors)`
              : 'Execute workflow'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleLibrary}
          className={`h-10 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border shadow-lg transition ${
            libraryOpen
              ? 'bg-n8n-400/15 border-n8n-400 text-n8n-300'
              : 'bg-rock-925 hover:bg-rock-800 border-rock-600 text-rock-100'
          }`}
          title="Toggle 242 SVG Nodes Panel"
        >
          <Layers className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Nodes (284)</span>
        </button>
      </div>
      )}
    </>
  );
};
