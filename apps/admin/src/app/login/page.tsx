'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { useAuth } from '@/hooks/use-auth';
import { BlinkLogo } from '@/components/blink-logo';

type Step = 'email' | 'password';
type Status = 'idle' | 'loading';

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-sm px-4 py-2.5" style={{ background: 'color-mix(in srgb, var(--color-destructive) 10%, transparent)' }}>
      <p className="body-sm text-destructive">{message}</p>
    </div>
  );
}

function OrDivider() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 border-t border-stroke-light" />
      <span className="body-sm text-content-quaternary uppercase tracking-wider">or</span>
      <div className="flex-1 border-t border-stroke-light" />
    </div>
  );
}

function GoogleGIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

interface GoogleButtonProps {
  onSuccess: (r: CredentialResponse) => void;
  onError: () => void;
}

function GoogleButton({ onSuccess, onError }: GoogleButtonProps) {
  return (
    <div className="group relative h-12 w-full cursor-pointer">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center gap-3 rounded-full border border-stroke-light bg-card-base transition-colors group-hover:border-stroke-strong"
      >
        <GoogleGIcon />
        <span className="title-8 text-content-primary">Sign in with Google</span>
      </div>
      <div className="absolute inset-0 flex items-center justify-center rounded-full opacity-0">
        <GoogleLogin onSuccess={onSuccess} onError={onError} size="large" width={800} shape="pill" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hero panel
// ---------------------------------------------------------------------------

function HeroPanel() {
  return (
    <div
      className="relative hidden lg:flex lg:w-1/2 flex-col"
      style={{ background: 'linear-gradient(135deg, #003A47 0%, #005C6B 50%, #003A47 100%)' }}
    >
      {/* subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      {/* decorative circles */}
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #009691, transparent)' }} />
      <div className="absolute -top-16 -left-16 h-64 w-64 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #009691, transparent)' }} />

      {/* logo */}
      <div className="relative z-10 px-10 py-8">
        <BlinkLogo width={160} textColor="#ffffff" />
      </div>

      {/* centred copy */}
      <div className="relative z-10 flex flex-1 flex-col items-start justify-center px-10 pb-16">
        <p className="title-bold-5 text-white mb-3 leading-tight">
          Admin<br />Dashboard
        </p>
        <p className="body text-white/60">
          Manage webinars, users,<br />and analytics.
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Login page
// ---------------------------------------------------------------------------

export default function AdminLoginPage() {
  const [step, setStep] = useState<Step>('email');
  const [visible, setVisible] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();
  const passwordRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  // Focus email on mount
  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  // Focus password when step changes to password
  useEffect(() => {
    if (step === 'password') {
      setTimeout(() => passwordRef.current?.focus(), 160);
    }
  }, [step]);

  function transition(toStep: Step) {
    setVisible(false);
    setTimeout(() => {
      setStep(toStep);
      setError('');
      setVisible(true);
    }, 150);
  }

  const handleEmailContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    transition('password');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('loading');
    try {
      await login(email, password);
      router.push('/');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(
        message === 'Insufficient permissions'
          ? 'Access denied. Admin or Super Admin role required.'
          : 'Invalid email or password.',
      );
      setStatus('idle');
    }
  };

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) { setError('Google sign-in failed'); return; }
    setError('');
    setStatus('loading');
    try {
      await loginWithGoogle(response.credential);
      router.push('/');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign-in failed';
      setError(
        message === 'Insufficient permissions'
          ? 'Access denied. Admin or Super Admin role required.'
          : 'Google sign-in failed.',
      );
      setStatus('idle');
    }
  };

  const isLoading = status === 'loading';

  return (
    <div className="flex min-h-screen overflow-hidden">
      <HeroPanel />

      {/* Form panel */}
      <div className="relative flex flex-1 flex-col items-center justify-center bg-background px-6 py-12">

        {/* Mobile logo */}
        <div className="absolute left-0 top-0 px-8 py-6 lg:hidden">
          <BlinkLogo width={140} />
        </div>

        {/* Step form */}
        <div
          className="w-full max-w-[400px] transition-opacity duration-150"
          style={{ opacity: visible ? 1 : 0 }}
        >
          {step === 'email' ? (
            <div>
              <h1 className="title-bold-5 text-content-primary mb-8">Sign in to Admin</h1>
              <form onSubmit={handleEmailContinue} className="flex flex-col gap-5">
                {error && <ErrorBanner message={error} />}
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="title-8 text-content-primary">Email</label>
                  <input
                    ref={emailRef}
                    id="email"
                    type="email"
                    placeholder="you@mindvalley.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-12 w-full rounded-sm border border-stroke-light bg-card-base px-4 body text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading || !email}
                  className="h-12 w-full rounded-full bg-primary text-white title-8 hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </form>
              <div className="mt-6 flex flex-col gap-5">
                <OrDivider />
                <GoogleButton onSuccess={handleGoogleSuccess} onError={() => setError('Google sign-in failed')} />
              </div>
            </div>
          ) : (
            <div>
              <h1 className="title-bold-5 text-content-primary mb-2">Welcome back</h1>
              <div className="flex items-center gap-2 mb-8">
                <span className="body text-content-secondary truncate max-w-[260px]">{email}</span>
                <button
                  type="button"
                  onClick={() => transition('email')}
                  className="body-sm text-primary hover:underline shrink-0"
                >
                  Change
                </button>
              </div>
              <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-5">
                {error && <ErrorBanner message={error} />}
                <div className="flex flex-col gap-2">
                  <label htmlFor="password" className="title-8 text-content-primary">Password</label>
                  <div className="relative">
                    <input
                      ref={passwordRef}
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 w-full rounded-sm border border-stroke-light bg-card-base px-4 pr-12 body text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-content-quaternary hover:text-content-secondary transition-colors p-1"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isLoading || !password}
                  className="h-12 w-full rounded-full bg-primary text-white title-8 hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Signing in…' : 'Sign In'}
                </button>
              </form>
              <div className="mt-6 flex flex-col gap-5">
                <OrDivider />
                <GoogleButton onSuccess={handleGoogleSuccess} onError={() => setError('Google sign-in failed')} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
