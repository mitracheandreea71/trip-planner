'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { api } from '../lib/api';
import styles from './AuthForm.module.css';

function getSafeRedirectPath() {
  const next = new URLSearchParams(window.location.search).get('next');
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\') || next.startsWith('/login') || next.startsWith('/signup')) return '/explore';
  return next;
}

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter(); const signup = mode === 'signup';
  const [error, setError] = useState(''); const [success, setSuccess] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setSuccess(''); setBusy(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload: Record<string, string> = { email: String(form.get('email')), password: String(form.get('password')) };
    if (signup) { payload.name = String(form.get('name')); if (payload.password !== String(form.get('confirmPassword'))) { setError('Parolele nu se potrivesc.'); setBusy(false); return; } }
    try {
      const result = await api<{ message?: string; user?: { role: string } }>(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(payload) });
      if (signup) { setSuccess(result.message || 'Cererea a fost trimisă și așteaptă aprobarea administratorului.'); formElement.reset(); return; }
      router.push(result.user?.role === 'ADMIN' ? '/explore' : getSafeRedirectPath()); router.refresh();
    }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'A apărut o eroare.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-layout"><section className="auth-story"><div><span className="eyebrow">URMĂTOAREA POVESTE ÎNCEPE AICI</span><h1>Mai puțin planificat.<br/><em>Mai mult trăit.</em></h1><p>Salvează locurile care te inspiră și transformă-le în călătorii pe care abia aștepți să le faci.</p></div><div className="auth-visual"><span className="auth-quote">UN LOC NOU. O POVESTE NOUĂ. ✳</span></div></section><section className="auth-card"><div className="auth-tabs"><Link className={!signup ? 'active' : ''} href="/login">Intră în cont</Link><Link className={signup ? 'active' : ''} href="/signup">Creează cont</Link></div><h2>{signup ? 'Creează-ți contul' : 'Bine ai revenit'}</h2><p className="auth-subtitle">{signup ? 'Conturile noi necesită aprobarea administratorului.' : 'Continuă să-ți organizezi următoarea aventură.'}</p><form className={`auth-form${signup ? ' auth-form-signup' : ''}`} onSubmit={submit}>{signup && <><label htmlFor="name">Cum te numim?</label><input id="name" name="name" autoComplete="name" placeholder="Numele tău" required maxLength={80}/></>}<label htmlFor="email">Adresa de email</label><input id="email" name="email" type="email" autoComplete="email" placeholder="tu@email.com" required/><label htmlFor="password">Parola</label><input id="password" name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} placeholder="Cel puțin 10 caractere" minLength={10} maxLength={128} required/>{signup && <><label htmlFor="confirmPassword">Confirmă parola</label><input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Scrie parola din nou" required/></>}<button className="auth-submit" disabled={busy}>{busy ? 'Se procesează…' : signup ? 'Trimite cererea ↗' : 'Intră în cont ↗'}</button>{error && <p className="auth-error" role="alert">{error}</p>}{success && <p className={styles.success} role="status">{success}</p>}</form><p className="auth-switch">{signup ? 'Ai deja un cont?' : 'Nu ai încă un cont?'} <Link href={signup ? '/login' : '/signup'}>{signup ? 'Intră în cont' : 'Creează unul'}</Link></p></section></main>;
}
