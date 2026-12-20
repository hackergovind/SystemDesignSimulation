import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Circle,
  Download,
  Eraser,
  Highlighter,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  PenTool,
  Plus,
  Redo2,
  Square,
  StickyNote,
  Sun,
  Trash2,
  Type,
  Undo2,
  X,
} from 'lucide-react';

type BoardTool = 'pen' | 'highlighter' | 'arrow' | 'rect' | 'circle' | 'eraser' | 'sticky' | 'text';

interface Point {
  x: number;
  y: number;
}

interface DrawElement {
  id: string;
  tool: 'pen' | 'highlighter' | 'arrow' | 'rect' | 'circle' | 'eraser';
  color: string;
  size: number;
  points: Point[];
}

interface StickyItem {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface TextItem {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface BoardSnapshot {
  elements: DrawElement[];
  stickies: StickyItem[];
  texts: TextItem[];
}

const STORAGE_KEY = 'system-design-whiteboard-note-v1';

const COLORS = [
  '#1f2937',
  '#ef4444',
  '#22c55e',
  '#3b82f6',
  '#9e6199',
  '#a3b800',
];

const STICKY_COLORS = ['#fef08a', '#fed7aa', '#bbf7d0', '#bfdbfe', '#f5d0fe'];

const SIZES = [2, 4, 8];

function drawElementOnCtx(ctx: CanvasRenderingContext2D, el: DrawElement) {
  if (el.points.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (el.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = el.size * 5;
  } else if (el.tool === 'highlighter') {
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = el.color;
    ctx.lineWidth = el.size * 3.8;
  } else {
    ctx.strokeStyle = el.color;
    ctx.lineWidth = el.size;
  }

  if (el.tool === 'pen' || el.tool === 'highlighter' || el.tool === 'eraser') {
    ctx.beginPath();
    ctx.moveTo(el.points[0].x, el.points[0].y);
    for (let i = 1; i < el.points.length; i++) {
      const p = el.points[i];
      ctx.lineTo(p.x, p.y);
    }
    if (el.points.length === 1) {
      ctx.lineTo(el.points[0].x + 0.1, el.points[0].y + 0.1);
    }
    ctx.stroke();
  } else if (el.points.length >= 2) {
    const start = el.points[0];
    const end = el.points[el.points.length - 1];

    if (el.tool === 'rect') {
      ctx.beginPath();
      ctx.roundRect(
        Math.min(start.x, end.x),
        Math.min(start.y, end.y),
        Math.abs(end.x - start.x),
        Math.abs(end.y - start.y),
        8
      );
      ctx.stroke();
    } else if (el.tool === 'circle') {
      const rx = Math.abs(end.x - start.x) / 2;
      const ry = Math.abs(end.y - start.y) / 2;
      const cx = (start.x + end.x) / 2;
      const cy = (start.y + end.y) / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (el.tool === 'arrow') {
      const angle = Math.atan2(end.y - start.y, end.x - start.x);
      const headLen = Math.max(10, el.size * 3.5);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(
        end.x - headLen * Math.cos(angle - Math.PI / 6),
        end.y - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(
        end.x - headLen * Math.cos(angle + Math.PI / 6),
        end.y - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.stroke();
    }
  }
  ctx.restore();
}

interface WhiteboardNoteDrawerProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const WhiteboardNoteDrawer: React.FC<WhiteboardNoteDrawerProps> = ({
  open,
  onOpen,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  const [expanded, setExpanded] = useState(false);
  const [boardDark, setBoardDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sds-whiteboard-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [tool, setTool] = useState<BoardTool>('pen');
  const [color, setColor] = useState<string>(COLORS[0]);
  const [size, setSize] = useState<number>(SIZES[1]);
  const [boardZoom, setBoardZoom] = useState<number>(1);

  const [data, setData] = useState<BoardSnapshot>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.elements)) return parsed;
      }
    } catch {
      // ignore
    }
    return { elements: [], stickies: [], texts: [] };
  });

  const [undoStack, setUndoStack] = useState<BoardSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<BoardSnapshot[]>([]);
  const [drawingEl, setDrawingEl] = useState<DrawElement | null>(null);
  const [draggingSticky, setDraggingSticky] = useState<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem('sds-whiteboard-theme', boardDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [boardDark]);

  const commit = (next: BoardSnapshot) => {
    setUndoStack((u) => [...u.slice(-24), data]);
    setRedoStack([]);
    setData(next);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, data]);
    setData(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, data]);
    setData(next);
  };

  // Render all canvas strokes cleanly with DPR scaling
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const surface = surfaceRef.current;
    if (!canvas || !surface) return;

    const render = () => {
      const rect = surface.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr * boardZoom, 0, 0, dpr * boardZoom, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const el of data.elements) {
        drawElementOnCtx(ctx, el);
      }
      if (drawingEl) {
        drawElementOnCtx(ctx, drawingEl);
      }
    };

    render();
    window.addEventListener('resize', render);
    return () => window.removeEventListener('resize', render);
  }, [open, expanded, data.elements, drawingEl, boardZoom]);

  const toBoardPoint = (clientX: number, clientY: number): Point => {
    const rect = surfaceRef.current?.getBoundingClientRect();
    if (!rect) return { x: clientX, y: clientY };
    return {
      x: (clientX - rect.left) / boardZoom,
      y: (clientY - rect.top) / boardZoom,
    };
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, out.width, out.height);
    // Subtle grid in exported PNG
    const dpr = window.devicePixelRatio || 1;
    const step = 24 * dpr;
    ctx.strokeStyle = 'rgba(0,0,0,0.055)';
    ctx.lineWidth = 1;
    for (let x = 0; x < out.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, out.height);
      ctx.stroke();
    }
    for (let y = 0; y < out.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(out.width, y);
      ctx.stroke();
    }
    ctx.drawImage(canvas, 0, 0);
    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = 'system-design-note-board.png';
    a.click();
  };

  // Compact Right-Edge Floating "Note" Tab when closed
  if (!open) {
    return (
      <button
        type="button"
        data-testid="note-edge-tab"
        onClick={onOpen}
        className="fixed right-0 top-[calc(50%+44px)] -translate-y-1/2 z-40 py-3 px-2 rounded-l-xl bg-rock-925 hover:bg-rock-800 border border-r-0 border-rock-600 shadow-[0_4px_16px_rgba(0,0,0,0.12)] flex flex-col items-center gap-1.5 text-rock-200 hover:text-rock-0 transition group"
        title="Open Whiteboard Note Board"
      >
        <PenTool className="w-4 h-4 text-rock-200 group-hover:scale-110 transition-transform" />
        <span
          className="text-[11px] font-semibold tracking-wide"
          style={{ writingMode: 'vertical-rl' }}
        >
          Note
        </span>
      </button>
    );
  }

  return (
    <section
      data-testid="whiteboard-note-drawer"
      className={`fixed right-0 top-14 bottom-0 z-40 border-l border-neutral-300 bg-[#f8f9fa] shadow-[-10px_0_32px_rgba(0,0,0,0.12)] flex flex-col overflow-hidden transition-[width] duration-200 ${
        expanded ? 'w-[calc(100vw-56px)]' : 'w-1/2 min-w-[420px]'
      }`}
    >
      {/* Miro-style Dual-Weight Light Square Grid Surface */}
      <div
        ref={surfaceRef}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('[data-board-ui="true"]')) return;
          const pt = toBoardPoint(e.clientX, e.clientY);

          if (tool === 'sticky') {
            const nextColor = STICKY_COLORS[data.stickies.length % STICKY_COLORS.length];
            commit({
              ...data,
              stickies: [
                ...data.stickies,
                {
                  id: `stk-${Date.now()}`,
                  x: Math.max(88, Math.round(pt.x - 80)),
                  y: Math.max(64, Math.round(pt.y - 50)),
                  text: '',
                  color: nextColor,
                },
              ],
            });
            setTool('pen');
            return;
          }

          if (tool === 'text') {
            commit({
              ...data,
              texts: [
                ...data.texts,
                {
                  id: `txt-${Date.now()}`,
                  x: Math.round(pt.x),
                  y: Math.round(pt.y),
                  text: 'Note...',
                  color,
                },
              ],
            });
            setTool('pen');
            return;
          }

          setDrawingEl({
            id: `el-${Date.now()}`,
            tool,
            color,
            size,
            points: [pt],
          });
        }}
        onPointerMove={(e) => {
          if (draggingSticky) {
            const dx = (e.clientX - draggingSticky.startX) / boardZoom;
            const dy = (e.clientY - draggingSticky.startY) / boardZoom;
            setData((prev) => ({
              ...prev,
              stickies: prev.stickies.map((s) =>
                s.id === draggingSticky.id
                  ? {
                      ...s,
                      x: Math.round(draggingSticky.origX + dx),
                      y: Math.round(draggingSticky.origY + dy),
                    }
                  : s
              ),
            }));
            return;
          }

          if (!drawingEl) return;
          const pt = toBoardPoint(e.clientX, e.clientY);
          if (
            drawingEl.tool === 'pen' ||
            drawingEl.tool === 'highlighter' ||
            drawingEl.tool === 'eraser'
          ) {
            setDrawingEl({ ...drawingEl, points: [...drawingEl.points, pt] });
          } else {
            setDrawingEl({ ...drawingEl, points: [drawingEl.points[0], pt] });
          }
        }}
        onPointerUp={() => {
          setDraggingSticky(null);
          if (!drawingEl) return;
          commit({ ...data, elements: [...data.elements, drawingEl] });
          setDrawingEl(null);
        }}
        onPointerLeave={() => {
          setDraggingSticky(null);
          if (!drawingEl) return;
          commit({ ...data, elements: [...data.elements, drawingEl] });
          setDrawingEl(null);
        }}
        className={`relative w-full h-full overflow-hidden touch-none ${
          tool === 'text' ? 'cursor-text' : tool === 'sticky' ? 'cursor-copy' : 'cursor-crosshair'
        }`}
        style={{
          backgroundColor: boardDark ? '#18181b' : '#f8f9fa',
          backgroundImage: boardDark
            ? `
              linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px),
              linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)
            `
            : `
              linear-gradient(to right, rgba(0,0,0,0.045) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(0,0,0,0.045) 1px, transparent 1px),
              linear-gradient(to right, rgba(0,0,0,0.085) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(0,0,0,0.085) 1px, transparent 1px)
            `,
          backgroundSize: `${24 * boardZoom}px ${24 * boardZoom}px, ${24 * boardZoom}px ${24 * boardZoom}px, ${120 * boardZoom}px ${120 * boardZoom}px, ${120 * boardZoom}px ${120 * boardZoom}px`,
        }}
      >
        {/* Crisp Drawing Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Sticky Notes Layer */}
        {data.stickies.map((stk) => (
          <div
            key={stk.id}
            data-board-ui="true"
            style={{
              left: stk.x * boardZoom,
              top: stk.y * boardZoom,
              backgroundColor: stk.color,
            }}
            className="absolute w-44 min-h-[120px] rounded-md shadow-[0_4px_14px_rgba(0,0,0,0.12)] border border-black/10 p-2.5 flex flex-col gap-1 z-10"
          >
            <div
              onPointerDown={(e) => {
                e.stopPropagation();
                setDraggingSticky({
                  id: stk.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: stk.x,
                  origY: stk.y,
                });
              }}
              className="flex items-center justify-between cursor-grab active:cursor-grabbing text-[10px] text-neutral-600/80 select-none"
            >
              <span>Drag</span>
              <button
                type="button"
                onClick={() =>
                  commit({ ...data, stickies: data.stickies.filter((s) => s.id !== stk.id) })
                }
                className="hover:text-red-600"
                title="Delete sticky"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <textarea
              value={stk.text}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  stickies: prev.stickies.map((s) =>
                    s.id === stk.id ? { ...s, text: e.target.value } : s
                  ),
                }))
              }
              placeholder="Write note..."
              rows={4}
              className="w-full flex-1 bg-transparent resize-none text-xs text-neutral-800 placeholder:text-neutral-500 focus:outline-none leading-relaxed"
            />
          </div>
        ))}

        {/* Inline Text Notes Layer */}
        {data.texts.map((t) => (
          <div
            key={t.id}
            data-board-ui="true"
            style={{ left: t.x * boardZoom, top: t.y * boardZoom }}
            className="absolute z-10 group flex items-start gap-1"
          >
            <input
              value={t.text}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  texts: prev.texts.map((item) =>
                    item.id === t.id ? { ...item, text: e.target.value } : item
                  ),
                }))
              }
              style={{ color: t.color }}
              className="bg-transparent border border-transparent focus:border-neutral-300 focus:bg-white/80 rounded px-1.5 py-0.5 text-sm font-medium focus:outline-none min-w-[80px]"
            />
            <button
              type="button"
              onClick={() =>
                commit({ ...data, texts: data.texts.filter((item) => item.id !== t.id) })
              }
              className="opacity-0 group-hover:opacity-100 h-5 w-5 rounded bg-white border border-neutral-200 flex items-center justify-center text-neutral-400 hover:text-red-500"
              title="Delete text"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {/* Top-Left Miro-style Whiteboard Header Pill */}
        <div
          data-board-ui="true"
          className={`absolute left-3 top-3 z-20 h-10 px-3 rounded-xl border shadow-sm flex items-center gap-2.5 ${
            boardDark
              ? 'bg-zinc-800 border-zinc-700 text-zinc-100'
              : 'bg-white border-neutral-200 text-neutral-900'
          }`}
        >
          <div className="leading-tight">
            <div className={`text-xs font-bold ${boardDark ? 'text-zinc-100' : 'text-neutral-900'}`}>
              Whiteboard
            </div>
            <div className={`text-[9px] -mt-0.5 ${boardDark ? 'text-zinc-400' : 'text-neutral-400'}`}>
              System Design Notes
            </div>
          </div>
          <div className={`h-5 border-r ${boardDark ? 'border-zinc-700' : 'border-neutral-200'}`} />
          <button
            type="button"
            onClick={handleExportPng}
            className={`h-7 w-7 rounded-lg flex items-center justify-center transition ${
              boardDark
                ? 'hover:bg-zinc-700 text-zinc-300 hover:text-white'
                : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
            title="Download board as PNG"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>

        {/* Top-Right Compact Controls Pill */}
        <div
          data-board-ui="true"
          className={`absolute right-3 top-3 z-20 h-10 px-2 rounded-xl border shadow-sm flex items-center gap-1 ${
            boardDark ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-neutral-200'
          }`}
        >
          <button
            type="button"
            data-testid="whiteboard-theme-toggle"
            onClick={() => setBoardDark((v) => !v)}
            className={`h-7 w-7 rounded-lg flex items-center justify-center transition ${
              boardDark
                ? 'hover:bg-zinc-700 text-[#e1ff00]'
                : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
            title={boardDark ? 'Whiteboard Light Mode' : 'Whiteboard Dark Mode'}
          >
            {boardDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (data.elements.length === 0 && data.stickies.length === 0 && data.texts.length === 0) return;
              commit({ elements: [], stickies: [], texts: [] });
            }}
            className={`h-7 px-2 rounded-lg text-[11px] font-medium flex items-center gap-1 transition ${
              boardDark
                ? 'hover:bg-red-500/20 text-zinc-300 hover:text-red-400'
                : 'hover:bg-red-50 text-neutral-500 hover:text-red-600'
            }`}
            title="Clear board"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className={`h-7 w-7 rounded-lg flex items-center justify-center transition ${
              boardDark
                ? 'hover:bg-zinc-700 text-zinc-300 hover:text-white'
                : 'hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900'
            }`}
            title={expanded ? 'Restore half-screen' : 'Expand full width'}
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <div className={`h-5 border-r mx-0.5 ${boardDark ? 'border-zinc-700' : 'border-neutral-200'}`} />

          <button
            type="button"
            onClick={onClose}
            className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition ${
              boardDark
                ? 'bg-zinc-100 hover:bg-white text-zinc-900'
                : 'bg-neutral-900 hover:bg-neutral-800 text-white'
            }`}
            title="Close Note Board"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* Miro-style Dual Left Floating Toolbar */}
        <div
          data-board-ui="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex items-start gap-2"
        >
          {/* Main Tool Column */}
          <div className="flex flex-col gap-2">
            <div className="p-1.5 rounded-2xl bg-white border border-neutral-200 shadow-md flex flex-col gap-1">
              {[
                { id: 'pen' as const, label: 'Pen', icon: PenTool },
                { id: 'highlighter' as const, label: 'Highlighter', icon: Highlighter },
                { id: 'arrow' as const, label: 'Arrow', icon: ArrowRight },
                { id: 'rect' as const, label: 'Rectangle', icon: Square },
                { id: 'circle' as const, label: 'Circle', icon: Circle },
                { id: 'sticky' as const, label: 'Sticky note', icon: StickyNote },
                { id: 'text' as const, label: 'Text', icon: Type },
                { id: 'eraser' as const, label: 'Eraser', icon: Eraser },
              ].map((item) => {
                const Icon = item.icon;
                const active = tool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTool(item.id)}
                    className={`h-9 w-9 rounded-xl flex items-center justify-center transition ${
                      active
                        ? 'bg-neutral-900 text-white shadow-sm'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                    }`}
                    title={item.label}
                  >
                    <Icon className="w-[17px] h-[17px]" />
                  </button>
                );
              })}
            </div>

            {/* Undo / Redo Pill */}
            <div className="p-1.5 rounded-2xl bg-white border border-neutral-200 shadow-md flex flex-col gap-1">
              <button
                type="button"
                disabled={undoStack.length === 0}
                onClick={handleUndo}
                className={`h-8 w-9 rounded-xl flex items-center justify-center transition ${
                  undoStack.length > 0
                    ? 'text-neutral-700 hover:bg-neutral-100'
                    : 'text-neutral-300 cursor-not-allowed'
                }`}
                title="Undo"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={redoStack.length === 0}
                onClick={handleRedo}
                className={`h-8 w-9 rounded-xl flex items-center justify-center transition ${
                  redoStack.length > 0
                    ? 'text-neutral-700 hover:bg-neutral-100'
                    : 'text-neutral-300 cursor-not-allowed'
                }`}
                title="Redo"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Secondary Brush Size + Color Swatch Column (exact Miro feel!) */}
          <div className="p-1.5 rounded-2xl bg-white border border-neutral-200 shadow-md flex flex-col items-center gap-1.5">
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`h-7 w-7 rounded-full flex items-center justify-center transition ${
                  size === s ? 'bg-neutral-200 ring-1 ring-neutral-400' : 'hover:bg-neutral-100'
                }`}
                title={`Brush size ${s}px`}
              >
                <span
                  className="rounded-full bg-neutral-800 block"
                  style={{ width: s + 2, height: s + 2 }}
                />
              </button>
            ))}

            <div className="w-5 border-t border-neutral-200 my-0.5" />

            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-6 w-6 rounded-full flex items-center justify-center transition ${
                  color === c ? 'ring-2 ring-offset-1 ring-neutral-700 scale-105' : 'hover:scale-105'
                }`}
                title={c}
              >
                <span
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ backgroundColor: c }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Bottom-Right Zoom Pill */}
        <div
          data-board-ui="true"
          className="absolute right-3 bottom-3 z-20 h-9 px-2 rounded-xl bg-white border border-neutral-200 shadow-sm flex items-center gap-1 text-xs"
        >
          <button
            type="button"
            onClick={() => setBoardZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(1))))}
            className="h-6 w-6 rounded hover:bg-neutral-100 flex items-center justify-center text-neutral-600"
            title="Zoom out"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setBoardZoom(1)}
            className="min-w-[40px] text-center font-medium text-neutral-700 tabular-nums"
            title="Reset zoom"
          >
            {Math.round(boardZoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setBoardZoom((z) => Math.min(2, Number((z + 0.1).toFixed(1))))}
            className="h-6 w-6 rounded hover:bg-neutral-100 flex items-center justify-center text-neutral-600"
            title="Zoom in"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
