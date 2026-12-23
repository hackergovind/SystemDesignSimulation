import React, { useState } from 'react';
import { Show, SignIn, SignUp } from '@clerk/react';
import { ArrowLeft } from 'lucide-react';

interface AuthGateProps {
  children: React.ReactNode;
}

const getInitialMode = (): 'signin' | 'signup' => {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('auth') === 'signup' ? 'signup' : 'signin';
  } catch {
    return 'signin';
  }
};

export const AuthGate: React.FC<AuthGateProps> = ({ children }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(getInitialMode);

  const switchMode = (next: 'signin' | 'signup') => {
    setMode(next);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('auth', next);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore
    }
  };

  return (
    <>
      <Show when="signed-in">{children}</Show>
      <Show when="signed-out">
        <div className="fixed inset-0 z-[100] bg-[#0b0b0c] text-[#efefe4] overflow-y-auto flex flex-col">
          {/* Top bar */}
          <div className="w-full flex items-center justify-between px-6 py-4 border-b border-white/10">
            <a
              href="/"
              className="flex items-center gap-2.5 text-[#efefe4] hover:opacity-80 transition"
            >
              <svg
                aria-label="HyperDesign"
                fill="none"
                height="22"
                viewBox="0 0 176 26"
                width="150"
                xmlns="http://www.w3.org/2000/svg"
              >
                <polygon points="2,4 20,13 2,22" fill="currentColor" />
                <text
                  x="29"
                  y="19.5"
                  fill="currentColor"
                  fontFamily="Georgia, 'Times New Roman', serif"
                  fontSize="21"
                  fontWeight="500"
                  letterSpacing="-0.02em"
                >
                  HyperDesign
                </text>
              </svg>
            </a>
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-neutral-300 hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to landing
            </a>
          </div>

          {/* Auth card */}
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-10">
            <div className="mb-6 text-center">
              <h1
                className="text-2xl font-medium tracking-tight text-[#efefe4]"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                {mode === 'signup' ? 'Create your HyperDesign account' : 'Sign in to HyperDesign'}
              </h1>
              <p className="mt-1.5 text-sm text-neutral-400">
                Continue to the SystemDesignSimulation Studio
              </p>
            </div>

            <div className="flex items-center gap-2 mb-5 p-1 rounded-lg bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`px-4 py-1.5 rounded-md text-xs font-medium transition ${
                  mode === 'signin'
                    ? 'bg-[#efefe4] text-[#0b0b0c]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`px-4 py-1.5 rounded-md text-xs font-medium transition ${
                  mode === 'signup'
                    ? 'bg-[#efefe4] text-[#0b0b0c]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Sign up
              </button>
            </div>

            {mode === 'signup' ? (
              <SignUp
                routing="hash"
                forceRedirectUrl="/studio.html"
                signInForceRedirectUrl="/studio.html"
              />
            ) : (
              <SignIn
                routing="hash"
                forceRedirectUrl="/studio.html"
                signUpForceRedirectUrl="/studio.html"
              />
            )}
          </div>
        </div>
      </Show>
    </>
  );
};
