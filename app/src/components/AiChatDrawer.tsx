import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  History,
  Loader2,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { Diagram, ModelConnection, ModelObject } from '../types';
import type { SimulationResult } from '../simulation/engine';
import { checkNvidiaStatus } from '../ai/aiArchitect';
import {
  askAiDoubt,
  buildWorkflowContext,
  loadChatSessions,
  saveChatSessions,
  type AiChatMessage,
  type AiChatSession,
} from '../ai/aiChat';

interface AiChatDrawerProps {
  open: boolean;
  scopeId: string; // user ID or 'guest'
  activeDiagram: Diagram;
  allObjects: ModelObject[];
  allConnections: ModelConnection[];
  simResult: SimulationResult | null;
  onClose: () => void;
}

const STARTER_DOUBTS = [
  'Explain this workflow simply',
  'Where could bottlenecks happen?',
  'How do L1/L2/L3 layers fit here?',
  'How to scale for 10x users?',
];

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function makeTitle(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > 38 ? `${clean.slice(0, 38)}…` : clean || 'New Chat';
}

/** Lightweight inline formatter for **bold** and `code` without extra deps. */
function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-rock-0">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1 py-0.5 rounded bg-rock-800 border border-rock-700 font-mono text-[11px] text-n8n-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function MessageContent({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (/^[-*•]\s+/.test(trimmed)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-n8n-400 shrink-0" />
              <span>{renderInline(trimmed.replace(/^[-*•]\s+/, ''))}</span>
            </div>
          );
        }
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[11px] font-bold text-n8n-300 shrink-0 tabular-nums">
                {numMatch[1]}.
              </span>
              <span>{renderInline(numMatch[2])}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  open,
  scopeId,
  activeDiagram,
  allObjects,
  allConnections,
  simResult,
  onClose,
}) => {
  const [sessions, setSessions] = useState<AiChatSession[]>(() => loadChatSessions(scopeId));
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const loaded = loadChatSessions(scopeId);
    return loaded[0]?.id ?? null;
  });
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [nvidiaReady, setNvidiaReady] = useState<boolean>(false);

  const endRef = useRef<HTMLDivElement>(null);

  // Reload chat history whenever user logs in / switches accounts
  useEffect(() => {
    const loaded = loadChatSessions(scopeId);
    setSessions(loaded);
    setActiveSessionId(loaded[0]?.id ?? null);
  }, [scopeId]);

  useEffect(() => {
    if (!open) return;
    checkNvidiaStatus().then((s) => setNvidiaReady(s.configured));
  }, [open]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );

  useEffect(() => {
    if (open && view === 'chat') {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, view, activeSession?.messages.length, loading]);

  const wfContext = useMemo(
    () => buildWorkflowContext(activeDiagram, allObjects, allConnections, simResult),
    [activeDiagram, allObjects, allConnections, simResult]
  );

  const persistSessions = (next: AiChatSession[]) => {
    setSessions(next);
    saveChatSessions(scopeId, next);
  };

  const handleNewChat = () => {
    setActiveSessionId(null);
    setView('chat');
    setInput('');
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = sessions.filter((s) => s.id !== id);
    persistSessions(next);
    if (activeSessionId === id) {
      setActiveSessionId(next[0]?.id ?? null);
    }
  };

  const handleClearAll = () => {
    persistSessions([]);
    setActiveSessionId(null);
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    const userMsg: AiChatMessage = {
      id: `m-${Date.now()}-u`,
      role: 'user',
      content: text,
      timestamp: nowTime(),
    };

    let targetSession: AiChatSession;
    let baseSessions: AiChatSession[];

    if (activeSession) {
      targetSession = {
        ...activeSession,
        workflowName: activeDiagram.name,
        updatedAt: 'Just now',
        messages: [...activeSession.messages, userMsg],
      };
      baseSessions = [
        targetSession,
        ...sessions.filter((s) => s.id !== activeSession.id),
      ];
    } else {
      targetSession = {
        id: `chat-${Date.now()}`,
        title: makeTitle(text),
        workflowName: activeDiagram.name,
        updatedAt: 'Just now',
        messages: [userMsg],
      };
      baseSessions = [targetSession, ...sessions];
    }

    setActiveSessionId(targetSession.id);
    persistSessions(baseSessions);
    setInput('');
    setView('chat');
    setLoading(true);

    try {
      const reply = await askAiDoubt(targetSession.messages, wfContext);
      const botMsg: AiChatMessage = {
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        content: reply.content,
        timestamp: nowTime(),
        source: reply.source,
      };
      const updatedSession: AiChatSession = {
        ...targetSession,
        updatedAt: nowTime(),
        messages: [...targetSession.messages, botMsg],
      };
      persistSessions([
        updatedSession,
        ...baseSessions.filter((s) => s.id !== targetSession.id),
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <aside
      data-testid="ai-chat-drawer"
      className="fixed right-0 top-14 bottom-0 z-30 w-[410px] max-w-[calc(100vw-56px)] border-l border-rock-750 bg-rock-925 shadow-2xl flex flex-col text-rock-100"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-rock-750 bg-rock-900/60 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-n8n-400 text-neutral-900 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-extrabold text-rock-0 truncate">AI Doubt Chat</h3>
              <span
                className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                  nvidiaReady ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                title={nvidiaReady ? 'Connected to NVIDIA Nemotron 3.5' : 'Local fallback mode'}
              />
            </div>
            <div className="text-[10.5px] text-rock-400 truncate">
              L{wfContext.level} · {wfContext.name} ({wfContext.nodeCount} nodes)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleNewChat}
            className="h-7 w-7 rounded-md hover:bg-rock-800 text-rock-300 hover:text-rock-0 flex items-center justify-center transition"
            title="New chat"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setView((v) => (v === 'chat' ? 'history' : 'chat'))}
            className={`h-7 px-2 rounded-md text-[11px] font-semibold flex items-center gap-1 transition ${
              view === 'history'
                ? 'bg-n8n-400/20 text-n8n-300'
                : 'hover:bg-rock-800 text-rock-300 hover:text-rock-0'
            }`}
            title="Toggle chat history"
          >
            <History className="w-3.5 h-3.5" />
            <span className="tabular-nums">{sessions.length}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-md hover:bg-rock-800 text-rock-400 hover:text-rock-0 flex items-center justify-center transition"
            aria-label="Close AI Chat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {view === 'history' ? (
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rock-400">
              Saved Chat History ({sessions.length})
            </span>
            {sessions.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-[11px] font-semibold text-red-500 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          {sessions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-rock-700 p-6 text-center text-xs text-rock-400 space-y-1.5">
              <History className="w-6 h-6 mx-auto text-rock-500" />
              <div className="font-semibold text-rock-200">No saved chats yet</div>
              <p>Start asking doubts — your conversations are saved automatically here.</p>
            </div>
          ) : (
            sessions.map((sess) => {
              const isCurrent = sess.id === activeSessionId;
              return (
                <button
                  key={sess.id}
                  type="button"
                  onClick={() => {
                    setActiveSessionId(sess.id);
                    setView('chat');
                  }}
                  className={`w-full text-left rounded-xl border p-3 transition flex items-start justify-between gap-2 ${
                    isCurrent
                      ? 'bg-n8n-400/15 border-n8n-600/45 dark:border-n8n-400/45'
                      : 'bg-rock-950/60 border-rock-750 hover:bg-rock-800/70'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-xs font-bold text-rock-0 truncate">{sess.title}</div>
                    <div className="text-[10.5px] text-rock-400 truncate">
                      {sess.workflowName} · {sess.messages.length} msgs · {sess.updatedAt}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(sess.id, e)}
                    className="h-6 w-6 rounded hover:bg-red-500/20 text-rock-400 hover:text-red-500 flex items-center justify-center shrink-0 transition"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </button>
              );
            })
          )}
        </div>
      ) : (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3 text-xs">
            {!activeSession || activeSession.messages.length === 0 ? (
              <div className="space-y-4 py-4">
                <div className="text-center space-y-2 px-3">
                  <div className="h-10 w-10 rounded-xl bg-n8n-400/20 border border-n8n-600/35 dark:border-n8n-400/35 text-n8n-300 flex items-center justify-center mx-auto">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-rock-0">
                    Ask any doubt about your design
                  </div>
                  <p className="text-[11.5px] text-rock-400 leading-relaxed">
                    I can see your live canvas (<strong className="text-rock-200">{wfContext.name}</strong>, L{wfContext.level}). Ask in English or Hinglish — chat history is saved automatically.
                  </p>
                </div>

                <div className="space-y-1.5 px-1">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-rock-400">
                    Quick Questions
                  </div>
                  {STARTER_DOUBTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="w-full text-left px-3 py-2 rounded-lg border border-rock-750 bg-rock-950/70 hover:bg-rock-800 hover:border-n8n-400/50 text-rock-200 font-medium transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeSession.messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2 ${isUser ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`h-6 w-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        isUser
                          ? 'bg-rock-800 border border-rock-700 text-rock-100'
                          : 'bg-n8n-400 text-neutral-900'
                      }`}
                    >
                      {isUser ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                    </div>

                    <div
                      className={`max-w-[82%] rounded-xl px-3 py-2.5 border ${
                        isUser
                          ? 'bg-rock-800 border-rock-700 text-rock-0'
                          : 'bg-rock-950 border-rock-750 text-rock-200'
                      }`}
                    >
                      <MessageContent content={msg.content} />
                      <div className="mt-1.5 flex items-center gap-2 text-[9.5px] text-rock-500">
                        <span>{msg.timestamp}</span>
                        {!isUser && msg.source && (
                          <span className="font-semibold text-n8n-300">
                            {msg.source === 'nvidia' ? 'Nemotron 3.5' : 'Local'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex items-start gap-2">
                <div className="h-6 w-6 rounded-md bg-n8n-400 text-neutral-900 flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div className="rounded-xl px-3 py-2.5 border border-rock-750 bg-rock-950 text-rock-300 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-n8n-300" />
                  <span>Thinking…</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-rock-750 bg-rock-900/50 shrink-0 space-y-1.5"
          >
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask a doubt… (Enter to send)"
                className="flex-1 rounded-xl bg-rock-950 border border-rock-700 px-3 py-2 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-400 resize-none"
              />
              <button
                type="submit"
                data-testid="ai-chat-send-btn"
                disabled={!input.trim() || loading}
                className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                  input.trim() && !loading
                    ? 'bg-n8n-400 hover:bg-n8n-500 text-neutral-900 shadow-sm'
                    : 'bg-rock-800 text-rock-500 cursor-not-allowed'
                }`}
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[10px] text-rock-500 px-0.5 flex items-center justify-between">
              <span>{nvidiaReady ? 'NVIDIA Nemotron 3.5 Lightning' : 'Local Fallback Mode'}</span>
              <span>Shift+Enter for new line</span>
            </div>
          </form>
        </>
      )}
    </aside>
  );
};
