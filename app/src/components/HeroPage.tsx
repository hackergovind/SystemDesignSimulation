import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Moon,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
  UserPlus,
  X,
} from 'lucide-react';
import { DEMO_CREDENTIALS, demoLogIn, demoSignUp, type DemoUser } from '../data/auth';
import { DEMO_WORKFLOWS, type DemoWorkflow } from '../data/demoWorkflows';
import { AnimatedSystemIcon, type SystemIconKey } from './AnimatedSystemIcons';

interface HeroPageProps {
  user: DemoUser | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onAuthChange: (user: DemoUser | null, afterAuthGoEditor?: boolean) => void;
  onOpenDemoWorkflow: (workflow: DemoWorkflow) => void;
  onCreateOwnWorkflow: () => void;
  onOpenAiHead?: () => void;
  onSignOut: () => void;
}

const BrandMark: React.FC = () => (
  <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" fill="none" aria-label="SystemDesign Studio">
    <circle cx="5.5" cy="14" r="2.6" stroke="#b8cc00" strokeWidth="2" />
    <circle cx="14" cy="7.5" r="2.6" stroke="#b8cc00" strokeWidth="2" />
    <circle cx="14" cy="20.5" r="2.6" stroke="#b8cc00" strokeWidth="2" />
    <circle cx="22.5" cy="14" r="2.6" stroke="#b8cc00" strokeWidth="2" />
    <path
      d="M8.1 12.8L11.4 9.1M8.1 15.2L11.4 18.9M16.6 9.1L19.9 12.8M16.6 18.9L19.9 15.2"
      stroke="#b8cc00"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </svg>
);

const PREVIEW_NODES: { label: string; sub: string; iconKey: SystemIconKey; color: string; bg: string; border: string }[] = [
  { label: 'API Gateway', sub: 'Routing & Auth', iconKey: 'api-gateway', color: '#7a8a00', bg: '#f7ffbf', border: '#d9ee45' },
  { label: 'Redis Cache', sub: 'Sub-ms Reads', iconKey: 'cache-redis', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
  { label: 'Primary DB', sub: 'ACID Ledger', iconKey: 'database', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Event Bus', sub: 'Kafka Outbox', iconKey: 'message-queue', color: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe' },
  { label: 'Monitoring', sub: 'SLA & Latency', iconKey: 'monitoring', color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
];

export const HeroPage: React.FC<HeroPageProps> = ({
  user,
  darkMode,
  onToggleDarkMode,
  onAuthChange,
  onOpenDemoWorkflow,
  onCreateOwnWorkflow,
  onOpenAiHead,
  onSignOut,
}) => {
  const [activeDocId, setActiveDocId] = useState<string>(DEMO_WORKFLOWS[0].id);
  const [authModal, setAuthModal] = useState<null | 'login' | 'signup'>(null);
  const [pendingCreate, setPendingCreate] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);

  // Auth form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const demosRef = useRef<HTMLElement>(null);
  const docsRef = useRef<HTMLElement>(null);

  const activeDoc =
    DEMO_WORKFLOWS.find((w) => w.id === activeDocId) ?? DEMO_WORKFLOWS[0];

  const handleScroll = () => {
    const top = scrollRef.current?.scrollTop ?? 0;
    setShowTopBtn(top > 420);
  };

  const scrollToEl = (el: HTMLElement | null) => {
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openAuth = (mode: 'login' | 'signup', goEditorAfter = false) => {
    setAuthError(null);
    setPendingCreate(goEditorAfter);
    setAuthModal(mode);
  };

  const handleCreateClick = () => {
    if (user) {
      onCreateOwnWorkflow();
    } else {
      openAuth('login', true);
    }
  };

  const handleReadDocs = (id: string) => {
    setActiveDocId(id);
    setTimeout(() => scrollToEl(docsRef.current), 20);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res =
      authModal === 'signup'
        ? demoSignUp(name, email, password)
        : demoLogIn(email, password);
    if (!res.ok) {
      setAuthError(res.error);
      return;
    }
    const goEditor = pendingCreate;
    setAuthModal(null);
    setPendingCreate(false);
    setName('');
    setEmail('');
    setPassword('');
    onAuthChange(res.user, goEditor);
  };

  const fillDemoCreds = () => {
    setAuthError(null);
    setAuthModal('login');
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
  };

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className="h-screen w-full overflow-y-auto overflow-x-hidden scroll-smooth select-text text-rock-100 background-dots relative"
    >
      {/* Subtle Ambient Top Glow */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-60 dark:opacity-30"
        style={{
          background:
            'radial-gradient(60% 60% at 50% 0%, rgba(225,255,0,0.22) 0%, rgba(225,255,0,0) 72%)',
        }}
      />

      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 h-14 border-b border-rock-750/90 bg-rock-925/92 backdrop-blur-md shadow-[0_1px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 min-w-0 hover:opacity-90 transition"
          >
            <BrandMark />
            <span className="text-sm font-extrabold text-rock-0 tracking-tight truncate">
              SystemDesign <span className="text-n8n-300">Studio</span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1 text-xs font-semibold text-rock-300 bg-rock-900/80 border border-rock-750 rounded-full p-1">
            <button
              type="button"
              onClick={() => scrollToEl(demosRef.current)}
              className="px-3 py-1 rounded-full hover:bg-rock-925 hover:text-rock-0 transition"
            >
              Demo Workflows
            </button>
            <button
              type="button"
              onClick={() => scrollToEl(docsRef.current)}
              className="px-3 py-1 rounded-full hover:bg-rock-925 hover:text-rock-0 transition"
            >
              Documentation
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="h-8 w-8 rounded-lg border border-rock-750 bg-rock-900 hover:bg-rock-800 text-rock-200 flex items-center justify-center transition"
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#e1ff00]" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <>
                <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-rock-900 border border-rock-750 text-xs">
                  <span className="h-5 w-5 rounded-full bg-n8n-400 text-neutral-900 font-bold text-[10px] flex items-center justify-center">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-rock-0 font-semibold max-w-[120px] truncate">
                    {user.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCreateOwnWorkflow}
                  className="h-8 px-3 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-xs font-bold transition shadow-sm"
                >
                  Open Studio
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="h-8 px-2.5 rounded-lg border border-rock-750 bg-rock-925 hover:bg-rock-800 text-rock-200 text-xs font-medium flex items-center gap-1 transition"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  data-testid="hero-login-btn"
                  onClick={() => openAuth('login', false)}
                  className="h-8 px-3 rounded-lg border border-rock-750 bg-rock-925 hover:bg-rock-800 text-rock-0 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log in</span>
                </button>
                <button
                  type="button"
                  data-testid="hero-signup-btn"
                  onClick={() => openAuth('signup', false)}
                  className="h-8 px-3.5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign up</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-14 text-center">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rock-925 border border-rock-750 text-[11px] font-semibold text-n8n-300 shadow-sm mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive System Design Studio · {DEMO_WORKFLOWS.length} Production Blueprints</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-rock-0 tracking-tight max-w-4xl mx-auto leading-[1.1]">
          Design, Simulate &amp; Stress-Test{' '}
          <span className="inline-block mt-1 px-3 py-0.5 rounded-xl bg-n8n-400 text-neutral-900 shadow-[0_6px_24px_rgba(225,255,0,0.35)]">
            Real Systems
          </span>
        </h1>

        <p className="mt-5 text-sm sm:text-base text-rock-300 max-w-2xl mx-auto leading-relaxed">
          Explore ready-made blueprints for E-commerce, Food Delivery, Ride Booking,
          Reservations, Video Streaming &amp; Agentic RAG. Open any workflow to evaluate
          latency, capacity and bottlenecks — or sign in to build your own.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-testid="create-own-workflow-cta"
            onClick={handleCreateClick}
            className="h-12 px-7 rounded-xl bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-sm font-extrabold flex items-center gap-2 shadow-[0_6px_20px_rgba(204,230,0,0.35)] transition"
          >
            {user ? <Layers className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>Create Your Own Workflows</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {onOpenAiHead && (
            <button
              type="button"
              data-testid="hero-ai-head-cta"
              onClick={onOpenAiHead}
              className="h-12 px-6 rounded-xl bg-n8n-400/20 hover:bg-n8n-400/30 border border-n8n-600/50 dark:border-n8n-400/50 text-n8n-300 text-sm font-extrabold flex items-center gap-2 shadow-sm transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask AI Head</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => scrollToEl(demosRef.current)}
            className="h-12 px-6 rounded-xl bg-rock-925 hover:bg-rock-800 border border-rock-700 text-rock-0 text-sm font-semibold flex items-center gap-2 shadow-sm transition"
          >
            <Play className="w-4 h-4 text-n8n-300" />
            <span>Explore Demo Workflows</span>
          </button>
        </div>

        {/* Sleek Live Architecture Preview Strip */}
        <div className="mt-12 max-w-4xl mx-auto rounded-2xl border border-rock-750 bg-rock-925/95 shadow-[0_14px_40px_rgba(0,0,0,0.06)] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-rock-800 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-2 font-mono text-rock-400">live-blueprint / checkout-flow</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-bold text-[10px]">
              Interactive Canvas
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-1">
            {PREVIEW_NODES.map((node, idx) => (
              <React.Fragment key={node.label}>
                <div className="flex flex-col items-center w-[112px] sm:w-[126px]">
                  <div
                    className="h-14 w-14 rounded-2xl border-[1.5px] flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: node.bg, borderColor: node.border }}
                  >
                    <AnimatedSystemIcon
                      iconKey={node.iconKey}
                      color={node.color}
                      state="active"
                      className="w-8 h-8"
                    />
                  </div>
                  <div className="mt-2 text-[11px] font-bold text-rock-0">{node.label}</div>
                  <div className="text-[9.5px] text-rock-400">{node.sub}</div>
                </div>
                {idx < PREVIEW_NODES.length - 1 && (
                  <div className="hidden sm:flex items-center -mt-6 px-1">
                    <span className="w-7 h-[2px] border-t-2 border-dashed border-rock-500/60" />
                    <ArrowRight className="w-3.5 h-3.5 text-rock-400 -ml-1" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Crisp Stats Row */}
        <div className="mt-8 max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { value: String(DEMO_WORKFLOWS.length), label: 'Demo Blueprints' },
            { value: '280+', label: 'System & ML Nodes' },
            { value: '100%', label: 'Interactive Flows' },
            { value: 'Live', label: 'Stress-Test Lab' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-rock-750 bg-rock-925/90 px-4 py-3 shadow-sm"
            >
              <div className="text-xl font-extrabold text-rock-0">{stat.value}</div>
              <div className="text-[11px] text-rock-400 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Demo Workflows Showcase Grid */}
      <section ref={demosRef} className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 scroll-mt-16">
        <div className="flex items-end justify-between gap-4 mb-7 flex-wrap">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-n8n-300 mb-1">
              Ready-to-Evaluate Blueprints
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-rock-0 tracking-tight">
              Showcase Demo Workflows
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-rock-400">
              Open any architecture in the canvas to inspect flows, node docs and stress-test under load.
            </p>
          </div>
          <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-rock-925 border border-rock-750 text-rock-300 shadow-sm">
            No login required for demos
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {DEMO_WORKFLOWS.map((wf) => (
            <article
              key={wf.id}
              data-testid={`demo-card-${wf.id}`}
              className="group relative rounded-2xl border border-rock-750 bg-rock-925 shadow-sm hover:shadow-xl hover:-translate-y-0.5 hover:border-rock-500 transition-all flex flex-col overflow-hidden"
            >
              {/* Subtle top accent strip */}
              <div
                className="h-1 w-full opacity-90"
                style={{ backgroundColor: wf.accentColor }}
              />

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="h-12 w-12 rounded-xl border-[1.5px] flex items-center justify-center shrink-0 shadow-sm"
                    style={{ backgroundColor: wf.accentBg, borderColor: wf.accentBorder }}
                  >
                    <AnimatedSystemIcon
                      iconKey={wf.iconKey}
                      color={wf.accentColor}
                      state="active"
                      className="w-7 h-7"
                    />
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rock-900 border border-rock-750 text-rock-200">
                    {wf.highlight}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-rock-0">{wf.title}</h3>
                <p className="mt-1.5 text-xs text-rock-400 leading-relaxed flex-1">
                  {wf.tagline}
                </p>

                <div className="mt-4 pt-3 border-t border-rock-800/80 flex items-center gap-3 text-[11px] font-mono text-rock-400">
                  <span>{wf.objects.length} nodes</span>
                  <span>·</span>
                  <span>{wf.connections.length} links</span>
                  <span>·</span>
                  <span>{wf.diagram.flows.length} flow</span>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-rock-800 bg-rock-950/70 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenDemoWorkflow(wf)}
                  className="flex-1 h-9 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Open &amp; Evaluate</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleReadDocs(wf.id)}
                  className="h-9 px-3.5 rounded-lg border border-rock-750 bg-rock-925 hover:bg-rock-800 text-rock-100 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Docs</span>
                </button>
              </div>
            </article>
          ))}

          {/* "Create Your Own Workflows" Card */}
          <article className="rounded-2xl border-2 border-dashed border-rock-600 bg-rock-925/85 hover:border-n8n-600 dark:hover:border-n8n-400 hover:shadow-lg transition-all p-6 flex flex-col items-center justify-center text-center min-h-[250px]">
            <div className="h-12 w-12 rounded-2xl bg-n8n-400/25 border border-n8n-600/45 dark:border-n8n-400/40 flex items-center justify-center text-n8n-300 shadow-sm">
              {user ? <Layers className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>
            <h3 className="mt-4 text-base font-extrabold text-rock-0">
              Create Your Own Workflows
            </h3>
            <p className="mt-1.5 text-xs text-rock-400 max-w-[240px] leading-relaxed">
              {user
                ? 'Jump straight into the canvas editor and build custom L1/L2/L3 systems.'
                : 'Log in or sign up (free demo auth) to design, save and simulate your own architectures.'}
            </p>
            <button
              type="button"
              onClick={handleCreateClick}
              className="mt-5 h-9 px-5 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            >
              <span>{user ? 'Go to Studio' : 'Log in to Create'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>
        </div>
      </section>

      {/* Embedded System Design Documentation Section */}
      <section ref={docsRef} className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-20 scroll-mt-16">
        <div className="mb-6">
          <div className="text-[11px] font-bold uppercase tracking-wider text-n8n-300 mb-1">
            Built-in Reference Guides
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-rock-0 tracking-tight">
            Architecture Reference Documentation
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-rock-400">
            Actors, requirements, service responsibilities, workflows, state machines, reliability notes &amp; official sources.
          </p>
        </div>

        <div className="rounded-2xl border border-rock-750 bg-rock-925 shadow-md overflow-hidden">
          {/* Tabs */}
          <div className="px-4 pt-3 pb-0 border-b border-rock-750 flex items-center gap-1.5 overflow-x-auto bg-rock-950/70">
            {DEMO_WORKFLOWS.map((wf) => {
              const active = wf.id === activeDoc.id;
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => setActiveDocId(wf.id)}
                  className={`px-4 py-2.5 rounded-t-xl text-xs font-bold border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
                    active
                      ? 'border-n8n-500 dark:border-n8n-400 text-rock-0 bg-rock-925 shadow-sm'
                      : 'border-transparent text-rock-400 hover:text-rock-100'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: wf.accentColor }}
                  />
                  <span>{wf.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Active Doc Content */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="max-w-3xl">
                <h3 className="text-xl sm:text-2xl font-extrabold text-rock-0">{activeDoc.title}</h3>
                <p className="mt-2 text-sm text-rock-200 leading-relaxed">
                  {activeDoc.doc.summary}
                </p>
                <p className="mt-2 text-[11px] text-rock-400 italic">
                  {activeDoc.doc.disclaimer}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDemoWorkflow(activeDoc)}
                className="h-10 px-4 rounded-xl bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-xs font-bold flex items-center gap-1.5 shrink-0 transition shadow-sm"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Open in Canvas &amp; Evaluate</span>
              </button>
            </div>

            {/* Actors & Requirements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-rock-750 bg-rock-950/70 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-rock-400 mb-2.5">
                  Actors
                </h4>
                <ul className="space-y-1.5 text-xs text-rock-200">
                  {activeDoc.doc.actors.map((a) => (
                    <li key={a} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-n8n-500 shrink-0" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-rock-750 bg-rock-950/70 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-rock-400 mb-2.5">
                  Key Requirements
                </h4>
                <ul className="space-y-1.5 text-xs text-rock-200">
                  {activeDoc.doc.requirements.map((r) => (
                    <li key={r} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Component Responsibilities Table */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-rock-400 mb-2.5">
                Component Responsibilities
              </h4>
              <div className="rounded-xl border border-rock-750 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[520px]">
                  <thead className="bg-rock-900 border-b border-rock-750 text-rock-300">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold w-[220px]">Component</th>
                      <th className="px-4 py-2.5 font-semibold">Responsibility</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rock-800">
                    {activeDoc.doc.responsibilities.map((row) => (
                      <tr key={row.component} className="hover:bg-rock-950/40">
                        <td className="px-4 py-2.5 font-semibold text-rock-0">{row.component}</td>
                        <td className="px-4 py-2.5 text-rock-200">{row.responsibility}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Core Workflow Steps & State Machine */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-rock-750 bg-rock-950/70 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-rock-400 mb-2.5">
                  Core Workflow Steps
                </h4>
                <ol className="space-y-2.5 text-xs text-rock-200">
                  {activeDoc.doc.workflowSteps.map((step, i) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="h-5 w-5 rounded-full bg-rock-850 border border-rock-700 text-[10px] font-bold text-rock-0 flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="pt-0.5 leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-rock-750 bg-rock-950/70 p-4">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-rock-400 mb-2">
                    Lifecycle State Path
                  </h4>
                  <div className="rounded-lg bg-[#0f172a] border border-rock-750 px-3.5 py-2.5 font-mono text-[11px] text-[#e1ff00] overflow-x-auto leading-relaxed">
                    {activeDoc.doc.statePath}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {activeDoc.doc.entities.map((ent) => (
                      <span
                        key={ent}
                        className="px-2 py-0.5 rounded bg-rock-900 border border-rock-750 text-[10px] font-mono text-rock-200"
                      >
                        {ent}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-rock-750 bg-rock-950/70 p-4">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-rock-400 mb-2">
                    Reliability &amp; Security
                  </h4>
                  <ul className="space-y-1.5 text-xs text-rock-200">
                    {activeDoc.doc.reliability.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-n8n-300 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Official Sources */}
            <div className="pt-4 border-t border-rock-800 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rock-400 mr-1">
                Sources:
              </span>
              {activeDoc.doc.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rock-750 bg-rock-900 hover:bg-rock-800 text-[11px] font-medium text-rock-100 transition"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="w-3 h-3 text-rock-400" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-rock-750 bg-rock-925 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-rock-400">
          <div className="flex items-center gap-2">
            <BrandMark />
            <span className="font-bold text-rock-0">SystemDesign Studio</span>
            <span>· Interactive Blueprints &amp; Demo Auth</span>
          </div>
          <button
            type="button"
            onClick={handleCreateClick}
            className="text-n8n-300 hover:underline font-semibold"
          >
            Create Your Own Workflows →
          </button>
        </div>
      </footer>

      {/* Floating Back-to-Top Button */}
      {showTopBtn && (
        <button
          type="button"
          onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-5 bottom-5 z-30 h-10 w-10 rounded-full bg-rock-925 hover:bg-n8n-400 border border-rock-700 text-rock-0 hover:text-neutral-900 shadow-lg flex items-center justify-center transition"
          title="Back to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Demo Auth Modal (Log in / Sign up) */}
      {authModal && (
        <div
          data-testid="auth-modal-overlay"
          onClick={() => setAuthModal(null)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            data-testid="auth-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-rock-750 bg-rock-925 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-rock-750 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-rock-0">
                  {authModal === 'login' ? 'Log in to SystemDesign Studio' : 'Create Demo Account'}
                </h3>
                <p className="text-[11px] text-rock-400 mt-0.5">
                  {pendingCreate
                    ? 'Sign in to create & save your own workflows.'
                    : 'Demo authentication — stored locally in your browser.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuthModal(null)}
                className="h-8 w-8 rounded-lg hover:bg-rock-800 flex items-center justify-center text-rock-400 hover:text-rock-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-rock-900 border border-rock-750 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthModal('login');
                    setAuthError(null);
                  }}
                  className={`py-1.5 rounded-md transition ${
                    authModal === 'login'
                      ? 'bg-rock-925 text-rock-0 shadow-sm'
                      : 'text-rock-400 hover:text-rock-100'
                  }`}
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModal('signup');
                    setAuthError(null);
                  }}
                  className={`py-1.5 rounded-md transition ${
                    authModal === 'signup'
                      ? 'bg-rock-925 text-rock-0 shadow-sm'
                      : 'text-rock-400 hover:text-rock-100'
                  }`}
                >
                  Sign up
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {authModal === 'signup' && (
                  <div>
                    <label className="block text-[11px] font-medium text-rock-300 mb-1">
                      Full Name
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full h-9 rounded-lg bg-rock-900 border border-rock-750 px-3 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-medium text-rock-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-9 rounded-lg bg-rock-900 border border-rock-750 px-3 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-rock-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full h-9 rounded-lg bg-rock-900 border border-rock-750 px-3 text-xs text-rock-0 placeholder:text-rock-500 focus:outline-none focus:border-n8n-500"
                  />
                </div>

                {authError && (
                  <div className="rounded-lg bg-red-500/10 border border-red-500/35 px-3 py-2 text-[11px] text-red-600 dark:text-red-400">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full h-9 rounded-lg bg-n8n-400 hover:bg-n8n-500 text-neutral-900 text-xs font-bold transition shadow-sm"
                >
                  {authModal === 'login' ? 'Log in' : 'Create Demo Account'}
                </button>
              </form>

              <div className="pt-3 border-t border-rock-800 flex items-center justify-between gap-2 text-[11px] text-rock-400">
                <span className="truncate">
                  Demo: <code className="text-rock-200">{DEMO_CREDENTIALS.email}</code> /{' '}
                  <code className="text-rock-200">{DEMO_CREDENTIALS.password}</code>
                </span>
                <button
                  type="button"
                  onClick={fillDemoCreds}
                  className="text-n8n-300 font-semibold hover:underline shrink-0"
                >
                  Auto-fill
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
