import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Loader2, X } from 'lucide-react';
import { getMe } from '../services/api';
import LogoMark from '../components/app/LogoMark';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const ERROR_LABELS = {
  oidc_failed: {
    title: 'Sign-in Failed',
    description: 'Single sign-on with Stackryze Auth did not complete. Start a fresh sign-in below.',
  },
  github_auth_failed: {
    title: 'Sign-in Failed',
    description: 'GitHub sign-in failed to complete.',
  },
  no_account: {
    title: 'Account Not Found',
    description: 'No DNS account found for this login.',
  },
  not_verified: {
    title: 'Email Not Verified',
    description: 'Verify your Stackryze email before signing in.',
  },
  no_verified_email: {
    title: 'Email Not Verified',
    description: 'No verified email address was returned by the identity provider.',
  },
  auth_failed: {
    title: 'Authentication Failed',
    description: 'Authentication failed. Start a fresh sign-in below.',
  },
};

export default function Auth() {
  const location = useLocation();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState(null);
  const isCallback = location.pathname === '/auth/callback';
  const isSignup = location.pathname === '/signup';

  useEffect(() => {
    document.documentElement.classList.add('onyx');
    return () => document.documentElement.classList.remove('onyx');
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const errParam = params.get('error');
    if (errParam) {
      setAuthError(
        ERROR_LABELS[errParam] || { title: 'Sign-in Failed', description: errParam },
      );
    } else {
      setAuthError(null);
    }

    if (isCallback) {
      if (errParam) {
        navigate(`/login?error=${encodeURIComponent(errParam)}`, { replace: true });
        return;
      }
      localStorage.setItem('sr_auth', '1');
      navigate('/dashboard', { replace: true });
    } else if (!errParam) {
      getMe()
        .then((u) => {
          if (u && (u._id || u.id || u.email)) {
            localStorage.setItem('sr_auth', '1');
            navigate('/dashboard', { replace: true });
          }
        })
        .catch(() => {});
    }
  }, [isCallback, location.search, navigate]);

  const signIn = () => {
    setSigningIn(true);
    window.location.href = `${API_URL}/auth/sso`;
  };

  if (isCallback) {
    return (
      <div className="app-aurora relative flex min-h-[100dvh] items-center justify-center bg-background px-4 text-foreground antialiased">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card/60 px-6 py-4 text-sm text-foreground backdrop-blur-sm">
          <Loader2 aria-hidden="true" className="size-4 animate-spin text-term" />
          Signing you in…
        </div>
      </div>
    );
  }

  return (
    <div className="app-aurora relative flex min-h-[100dvh] flex-col items-center justify-center bg-background px-4 py-12 text-foreground antialiased">
      <Link
        to="/"
        className="absolute left-5 top-5 inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card/60 px-3 text-xs font-medium text-muted-foreground backdrop-blur-sm transition-colors hover:bg-accent hover:text-foreground sm:left-8 sm:top-6"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back
      </Link>

      <Link to="/" className="mb-9 flex items-center gap-2.5">
        <LogoMark className="size-7 text-foreground" />
        <span className="font-serif-display text-xl tracking-[-0.03em] text-foreground">
          Stackryze DNS
        </span>
      </Link>

      <h1 className="font-serif-display text-center text-[34px] font-normal leading-tight tracking-[-0.04em] text-foreground">
        {isSignup ? 'Create your Stackryze account' : 'Sign in to Stackryze'}
      </h1>
      <p className="mt-2 text-center text-[14px] text-muted-foreground">
        Use your Stackryze account to manage your DNS zones and records.
      </p>

      <div className="mt-9 w-full max-w-[400px] rounded-2xl border border-border bg-card/60 p-7 backdrop-blur-sm sm:p-9">
        {authError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-lg border border-destructive/25 bg-destructive/[0.07] px-3.5 py-3"
          >
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-semibold text-destructive">{authError.title}</p>
              <p className="mt-0.5 text-muted-foreground">{authError.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              aria-label="Dismiss error"
              className="rounded-md p-0.5 text-destructive transition-opacity hover:opacity-70"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={signIn}
          disabled={signingIn}
          className="group flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-[14px] font-medium text-background transition-[background-color,transform] hover:bg-foreground/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {signingIn ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Redirecting...
            </>
          ) : (
            <>
              <LogoMark className="size-4 text-background" />
              Continue with Stackryze
              <ArrowUpRight
                className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>

        <div className="my-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">secure sign-in</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          You&apos;ll be redirected to Stackryze Account to sign in with your email, passkey, or connected provider.
        </p>
      </div>

      <div className="mt-8 text-center text-[14px] text-muted-foreground">
        {isSignup ? (
          <>
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-foreground underline underline-offset-4 hover:text-term">
              Sign in
            </Link>
          </>
        ) : (
          <>
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-medium text-foreground underline underline-offset-4 hover:text-term">
              Create one
            </Link>
          </>
        )}
      </div>

      <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground/70">
        <Link to="/terms" className="transition-colors hover:text-foreground">Terms</Link>
        <span aria-hidden="true">·</span>
        <Link to="/privacy" className="transition-colors hover:text-foreground">Privacy</Link>
        <span aria-hidden="true">·</span>
        <a
          href="https://auth.stackryze.com/en/account/support"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-foreground"
        >
          Support
        </a>
      </div>
    </div>
  );
}
