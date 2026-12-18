import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react';
import { ChecklistState } from '../types';

interface OnboardingChecklistProps {
  checklist: ChecklistState;
  onToggleStep: (key: keyof ChecklistState) => void;
  onLoadSample: () => void;
  onAddFirstObject: () => void;
  onDismiss: () => void;
}

interface StepDef {
  key: keyof ChecklistState;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const OnboardingChecklist: React.FC<OnboardingChecklistProps> = ({
  checklist,
  onToggleStep,
  onLoadSample,
  onAddFirstObject,
  onDismiss,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedKey, setExpandedKey] = useState<keyof ChecklistState>('firstObject');
  const [menuOpen, setMenuOpen] = useState(false);

  const steps: StepDef[] = [
    {
      key: 'firstDiagram',
      title: 'Create your first diagram',
      description: 'Your Level 1 Context Diagram is ready in Default domain.',
    },
    {
      key: 'firstObject',
      title: 'Create your first object',
      description:
        'Objects can be systems, apps, stores, or components. They live in a model and can be reused across diagrams.',
      actionLabel: 'Add sample object',
      onAction: onAddFirstObject,
    },
    {
      key: 'firstConnection',
      title: 'Create your first connection',
      description: 'Drag from any node handle to another node to model data flow or dependencies.',
    },
    {
      key: 'zoomIntoObject',
      title: 'Zoom into an object',
      description: 'Use the bottom-left zoom controls or mouse wheel to inspect details.',
    },
    {
      key: 'addDetails',
      title: 'Add details to an object',
      description: 'Click any object on the canvas to open the right-side inspector and add tags or tech.',
    },
    {
      key: 'connectMcp',
      title: 'Connect MCP',
      description: 'Connect AI agents to your C4 model or load a full sample architecture.',
      actionLabel: 'Load Blogwoman sample',
      onAction: onLoadSample,
    },
  ];

  const completedCount = Object.values(checklist).filter(Boolean).length;
  const progressPct = Math.round((completedCount / steps.length) * 100);

  return (
    <aside
      data-testid="onboarding-checklist-card"
      className="fixed right-3 top-[62px] z-20 w-[340px] max-w-[calc(100vw-24px)] rounded-xl border border-rock-750 bg-rock-925/90 backdrop-blur-[4px] shadow-2xl text-rock-100 overflow-hidden"
    >
      <div className="px-4 pt-3.5 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-rock-0 leading-tight">
              Get started, Kecome
            </h2>
            <p className="mt-1 text-xs text-rock-400 leading-snug">
              Complete the steps below to get familiar with IcePanel
            </p>
          </div>
          <div className="flex items-center gap-1 relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="h-7 w-7 rounded-md flex items-center justify-center text-rock-300 hover:bg-rock-800 hover:text-rock-0 transition"
              title="Checklist options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-8 w-44 rounded-lg border border-rock-750 bg-rock-925 shadow-xl py-1 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLoadSample();
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-rock-150 hover:bg-rock-800 flex items-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  Load sample C4 model
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDismiss();
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-rock-300 hover:bg-rock-800"
                >
                  Hide checklist
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="h-7 w-7 rounded-md flex items-center justify-center text-rock-300 hover:bg-rock-800 hover:text-rock-0 transition"
              title={collapsed ? 'Expand checklist' : 'Collapse checklist'}
            >
              {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2.5">
          <div className="h-1.5 flex-1 rounded-full bg-rock-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-medium text-rock-300 tabular-nums">
            {completedCount}/{steps.length}
          </span>
        </div>
      </div>

      {!collapsed && (
        <div className="px-3 pb-3 max-h-[calc(100vh-210px)] overflow-y-auto space-y-2 border-t border-rock-800/70 pt-2.5">
          {steps.map((step) => {
            const done = checklist[step.key];
            const isExpanded = expandedKey === step.key;
            return (
              <div
                key={step.key}
                className={`rounded-lg border transition ${
                  isExpanded
                    ? 'border-rock-700 bg-rock-900/70'
                    : 'border-rock-800/80 bg-rock-925/50 hover:border-rock-750'
                }`}
              >
                <div className="flex items-center gap-2.5 px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.key)}
                    className="shrink-0 focus:outline-none"
                    title={done ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-rock-500 hover:text-rock-300" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedKey(isExpanded ? step.key : step.key)}
                    className={`flex-1 text-left text-[13px] font-medium ${
                      done ? 'text-rock-400 line-through' : 'text-rock-100'
                    }`}
                  >
                    {step.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedKey(step.key)}
                    className="text-rock-400 hover:text-rock-100"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="px-3 pb-3 pt-0.5 space-y-2.5">
                    {step.key === 'firstObject' && (
                      <div className="rounded-md border border-rock-750 bg-rock-900 p-3 flex items-center justify-center">
                        <div className="rounded-md border border-cyan-400/70 bg-rock-925 px-4 py-2 text-center shadow-[0_0_20px_rgba(39,205,233,0.12)]">
                          <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                            System
                          </div>
                          <div className="text-xs font-medium text-rock-0 mt-0.5">IcePanel</div>
                        </div>
                      </div>
                    )}
                    <p className="text-xs text-rock-300 leading-relaxed">{step.description}</p>
                    {step.actionLabel && step.onAction && (
                      <button
                        type="button"
                        onClick={step.onAction}
                        className="w-full rounded-md bg-rock-800 hover:bg-rock-700 border border-rock-700 px-2.5 py-1.5 text-xs font-medium text-rock-100 transition"
                      >
                        {step.actionLabel}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
};
