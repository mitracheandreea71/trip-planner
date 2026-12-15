'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { ApiError, api } from '../lib/api';
import { Skeleton } from './Skeleton';

type GateState = 'checking' | 'authenticated' | 'unauthenticated' | 'error';

export function AuthGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GateState>('checking');
  const [returnTo, setReturnTo] = useState('/');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setReturnTo(`${window.location.pathname}${window.location.search}`);
    api('/auth/me')
      .then(() => {
        if (active) setState('authenticated');
      })
      .catch((reason: unknown) => {
        if (!active) return;
        if (reason instanceof ApiError && reason.status === 401) {
          setState('unauthenticated');
          return;
        }
        setError(reason instanceof Error ? reason.message : 'Nu s-a putut verifica sesiunea.');
        setState('error');
      });

    return () => { active = false; };
  }, [attempt]);

  if (state === 'authenticated') return children;

  if (state === 'checking') {
    return (
      <main className="loading-state" role="status">
        <div>
          <Skeleton className="skeleton-line skeleton-line-title" />
          <p>Se verifică sesiunea…</p>
        </div>
      </main>
    );
  }

  if (state === 'error') {
    return (
      <main className="auth-gate-page">
        <section className="auth-gate-card auth-card" aria-labelledby="gate-error-title">
          <span className="eyebrow">VERIFICARE CONT</span>
          <h1 id="gate-error-title">Nu am putut verifica sesiunea.</h1>
          <p className="api-error" role="alert">{error}</p>
          <button
            className="search-button"
            type="button"
            onClick={() => {
              setError('');
              setState('checking');
              setAttempt((value) => value + 1);
            }}
          >
            Reîncearcă
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-gate-page">
      <section className="auth-gate-card auth-card" aria-labelledby="gate-title">
        <span className="eyebrow">ACCES CU CONT</span>
        <h1 id="gate-title">Conectează-te pentru a explora și planifica.</h1>
        <p>Destinațiile și planificatorul sunt disponibile după autentificare.</p>
        <div className="auth-gate-actions">
          <Link className="home-button home-button-light" href={`/login?next=${encodeURIComponent(returnTo)}`}>
            Intră în cont <span aria-hidden="true">↗</span>
          </Link>
          <Link className="auth-gate-signup" href="/signup">Creează un cont</Link>
        </div>
      </section>
    </main>
  );
}
