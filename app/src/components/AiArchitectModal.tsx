import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Layers,
  ListChecks,
  Loader2,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  SAMPLE_AI_PROMPTS,
  checkNvidiaStatus,
  generateArchitectureWithAI,
  type GeneratedArchitecture,
} from '../ai/aiArchitect';

interface AiArchitectModalProps {
  open: boolean;
  /** Optional currently active generated architecture so the user can re-open its mini doc anytime. */
  activeArchitecture?: GeneratedArchitecture | null;
  onClose: () => void;
  /** Called only when the user explicitly clicks "Open on Canvas (Manual Test)". */
  onOpenGenerated: (arch: GeneratedArchitecture) => void;
}

export const AiArchitectModal: React.FC<AiArchitectModalProps> = ({
  open,
  activeArchitecture = null,
  onClose,
  onOpenGenerated,
}) => {
  const [prompt, setPrompt] = useState('');
  const [generated, setGenerated] = useState<GeneratedArchitecture | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);
  const [nvidiaStatus, setNvidiaStatus] = useState<{ configured: boolean; model: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    checkNvidiaStatus().then(setNvidiaStatus);
    if (activeArchitecture && !generated) {
      setGenerated(activeArchitecture);
      setPrompt(activeArchitecture.prompt);
    }
    setError(null);
  }, [open, activeArchitecture]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleGenerate = async (rawPrompt?: string) => {
    const text = (rawPrompt ?? prompt).trim();
    if (!text) {
      setError('Please describe the system you want to design (for example: "WhatsApp chat app").');
      return;
    }
    if (loading) return;
    setError(null);
    setFallbackNote(null);
    setPrompt(text);
    setLoading(true);
    try {
      const { arch, fallbackReason } = await generateArchitectureWithAI(text);
      setGenerated(arch);
      if (fallbackReason) {
        setFallbackNote(`NVIDIA API unavailable (${fallbackReason}) — showed instant local blueprint instead.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    if (!generated) return;
    onOpenGenerated(generated);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        data-testid="ai-architect-modal"
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-rock-750 bg-rock-925 shadow-2xl overflow-hidden text-rock-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-rock-750 flex items-center justify-between gap-3 shrink-0 bg-rock-900/60">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-n8n-400 text-neutral-900 flex items-center justify-center shadow-sm shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-extrabold text-rock-0 tracking-tight">
                  AI Architect Head
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-n8n-400/20 border border-n8n-600/40 dark:border-n8n-400/40 text-n8n-300 text-[10px] font-bold uppercase tracking-wide inline-flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      nvidiaStatus?.configured ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {nvidiaStatus?.configured
                    ? 'NVIDIA Nemotron 3.5'
                    : 'Local Mode'}
                </span>
              </div>
              <p className="text-xs text-rock-400 truncate">
                Describe any system in plain words — get a clean workflow + beginner guide, then test it manually.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-rock-800 text-rock-400 hover:text-rock-0 flex items-center justify-center transition shrink-0"
            aria-label="Close AI Architect Head"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Prompt Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerate();
            }}
            className="space-y-3"
          >
            <label className="block text-xs font-bold text-rock-0">
              What system do you want to design?
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <textarea
                rows={2}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder='e.g. "WhatsApp-like real-time chat app" or "Hospital booking system"'
                className="flex-1 rounded-xl bg-rock-950 border border-rock-700 px-3.5 py-2.5 text-sm text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-400 resize-none"
              />
              <button
                type="submit"
                data-testid="ai-generate-btn"
                disabled={loading}
                className={`sm:w-48 shrink-0 rounded-xl font-extrabold text-sm px-4 py-2.5 flex items-center justify-center gap-2 shadow-sm transition ${
                  loading
                    ? 'bg-n8n-400/70 text-neutral-900 cursor-wait'
                    : 'bg-n8n-400 hover:bg-n8n-500 text-neutral-900'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Designing…</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Generate Workflow</span>
                  </>
                )}
              </button>
            </div>
            {error && <p className="text-xs font-medium text-red-500">{error}</p>}
            {fallbackNote && (
              <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                {fallbackNote}
              </p>
            )}

            {/* Quick Sample Prompts */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-rock-400">
                Try a quick idea (1-click):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_AI_PROMPTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => handleGenerate(sample)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition ${
                      prompt === sample
                        ? 'bg-n8n-400/20 border-n8n-600/50 dark:border-n8n-400/50 text-n8n-300'
                        : 'bg-rock-950 border-rock-750 text-rock-200 hover:bg-rock-800 hover:border-rock-600'
                    }`}
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* Generated Preview & Mini Documentation */}
          {generated ? (
            <div className="space-y-4 pt-2 border-t border-rock-750">
              {/* Header Card */}
              <div className="rounded-xl border border-n8n-600/35 dark:border-n8n-400/35 bg-n8n-400/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-n8n-400 text-neutral-900">
                      {generated.domain}
                    </span>
                    <span className="px-2 py-0.5 rounded border border-rock-700 bg-rock-925 text-[10px] font-semibold text-rock-200">
                      {generated.source === 'nvidia' ? 'NVIDIA Nemotron 3.5' : 'Local Blueprint'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      0 Port Errors · Ready
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-rock-0">{generated.title}</h3>
                  <p className="text-xs text-rock-300 leading-relaxed">{generated.doc.summary}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="rounded-lg bg-rock-925 border border-rock-750 px-3 py-2 text-center">
                    <div className="text-base font-extrabold text-rock-0 tabular-nums">
                      {1 + (generated.subDiagrams?.length ?? 0)}
                    </div>
                    <div className="text-[10px] text-rock-400 font-semibold">Layers</div>
                  </div>
                  <div className="rounded-lg bg-rock-925 border border-rock-750 px-3 py-2 text-center">
                    <div className="text-base font-extrabold text-rock-0 tabular-nums">
                      {generated.diagram.placements.length}
                    </div>
                    <div className="text-[10px] text-rock-400 font-semibold">L1 Nodes</div>
                  </div>
                  <div className="rounded-lg bg-rock-925 border border-rock-750 px-3 py-2 text-center">
                    <div className="text-base font-extrabold text-rock-0 tabular-nums">
                      {generated.objects.length}
                    </div>
                    <div className="text-[10px] text-rock-400 font-semibold">Total</div>
                  </div>
                </div>
              </div>

              {/* Architecture Layers (L1 -> L2 -> L3) */}
              {generated.doc.layersSummary && generated.doc.layersSummary.length > 1 && (
                <div className="rounded-xl border border-rock-750 bg-rock-950/60 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-rock-0">
                      <Layers className="w-4 h-4 text-n8n-300" />
                      <span>Internal Architecture Layers (L1 → L2 → L3)</span>
                    </div>
                    <span className="text-[11px] text-rock-400">
                      Click <strong className="text-n8n-300">L2 / L3 Internals</strong> badges on canvas
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {generated.doc.layersSummary.map((layer, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                          layer.level === 1
                            ? 'bg-n8n-400/10 border-n8n-600/35 dark:border-n8n-400/35'
                            : 'bg-rock-925 border-rock-750'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9.5px] font-extrabold ${
                                layer.level === 1
                                  ? 'bg-n8n-400 text-neutral-900'
                                  : layer.level === 2
                                  ? 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-300'
                                  : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              L{layer.level}
                            </span>
                            <span className="font-bold text-rock-0 truncate">{layer.name}</span>
                          </div>
                          {layer.parentName && (
                            <div className="text-[10px] text-rock-400 truncate mt-0.5">
                              Inside: {layer.parentName}
                            </div>
                          )}
                        </div>
                        <span className="text-[10.5px] font-semibold text-rock-400 shrink-0 tabular-nums">
                          {layer.nodeCount} nodes
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Why Built + Flow Steps */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-rock-750 bg-rock-950/60 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-rock-0">
                    <BookOpen className="w-4 h-4 text-n8n-300" />
                    <span>Why This Design Works</span>
                  </div>
                  <ul className="space-y-2 text-xs text-rock-300 leading-relaxed">
                    {generated.doc.whyBuiltThisWay.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-n8n-400 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-rock-750 bg-rock-950/60 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-rock-0">
                    <Layers className="w-4 h-4 text-n8n-300" />
                    <span>Step-by-Step Request Flow</span>
                  </div>
                  <ol className="space-y-2 text-xs text-rock-300 leading-relaxed">
                    {generated.doc.flowSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="h-5 w-5 rounded-md bg-rock-800 border border-rock-700 text-rock-0 text-[10px] font-bold flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Components Explained */}
              <div className="rounded-xl border border-rock-750 bg-rock-950/60 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-rock-0">
                    <Cpu className="w-4 h-4 text-n8n-300" />
                    <span>Components Explained ({generated.doc.components.length})</span>
                  </div>
                  <span className="text-[11px] text-rock-400">Beginner-friendly guide</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {generated.doc.components.map((comp) => (
                    <div
                      key={comp.name}
                      className="rounded-lg border border-rock-750 bg-rock-925 p-3 space-y-1"
                    >
                      <div className="text-xs font-bold text-rock-0">{comp.name}</div>
                      <div className="text-[11px] font-medium text-n8n-300">{comp.role}</div>
                      <div className="text-[11px] text-rock-400 leading-snug">
                        {comp.whyNeeded}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Manual Evaluation Reminder */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <FlaskConical className="w-4 h-4" />
                  <span>Manual Testing &amp; Evaluation Guide</span>
                </div>
                <p className="text-[11px] text-rock-300">
                  Nothing auto-runs when you open this workflow — you stay in full control to inspect and test it yourself:
                </p>
                <ul className="space-y-1.5 text-xs text-rock-200">
                  {generated.doc.manualTestGuide.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <ListChecks className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-rock-700 bg-rock-950/40 p-8 text-center space-y-2">
              <Sparkles className="w-7 h-7 text-n8n-300 mx-auto" />
              <div className="text-sm font-bold text-rock-0">
                No system design knowledge needed
              </div>
              <p className="text-xs text-rock-400 max-w-md mx-auto leading-relaxed">
                Enter any idea above (or pick a quick prompt). AI Head will build a clean, ready-to-inspect architecture diagram with a short guide so you can understand every box and evaluate it manually.
              </p>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-3.5 border-t border-rock-750 bg-rock-900/60 flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-rock-400 hidden sm:block">
            {generated
              ? 'Evaluation is 100% manual after opening on canvas.'
              : 'Tip: Press Ctrl + Enter to generate quickly.'}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-rock-700 bg-rock-925 hover:bg-rock-800 text-xs font-semibold text-rock-100 transition"
            >
              Close
            </button>
            <button
              type="button"
              data-testid="ai-open-canvas-btn"
              disabled={!generated}
              onClick={handleOpen}
              className={`h-9 px-4 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition ${
                generated
                  ? 'bg-n8n-400 hover:bg-n8n-500 text-neutral-900 shadow-sm'
                  : 'bg-rock-800 text-rock-500 cursor-not-allowed'
              }`}
            >
              <span>Open on Canvas (Manual Test)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
