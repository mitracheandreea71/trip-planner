'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { api } from '../lib/api';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter(); const signup = mode === 'signup';
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload: Record<string, string> = { email: String(form.get('email')), password: String(form.get('password')) };
    if (signup) { payload.name = String(form.get('name')); if (payload.password !== String(form.get('confirmPassword'))) { setError('Parolele nu se potrivesc.'); setBusy(false); return; } }
    try { await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(payload) }); router.push('/'); router.refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'A apărut o eroare.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-layout"><section className="auth-story"><div><span className="eyebrow">URMĂTOAREA POVESTE ÎNCEPE AICI</span><h1>Mai puțin planificat.<br/><em>Mai mult trăit.</em></h1><p>Salvează locurile care te inspiră și transformă-le în călătorii pe care abia aștepți să le faci.</p></div><div className="auth-visual"><span className="auth-quote">UN LOC NOU. O POVESTE NOUĂ. ✳</span></div></section><section className="auth-card"><div className="auth-tabs"><Link className={!signup ? 'active' : ''} href="/login">Intră în cont</Link><Link className={signup ? 'active' : ''} href="/signup">Creează cont</Link></div><h2>{signup ? 'Creează-ți contul' : 'Bine ai revenit'}</h2><p className="auth-subtitle">{signup ? 'Salvează ideile tale și planifică următoarea aventură.' : 'Continuă să-ți organizezi următoarea aventură.'}</p><form className="auth-form" onSubmit={submit}>{signup && <><label htmlFor="name">Cum te numim?</label><input id="name" name="name" autoComplete="name" placeholder="Numele tău" required maxLength={80}/></>}<label htmlFor="email">Adresa de email</label><input id="email" name="email" type="email" autoComplete="email" placeholder="tu@email.com" required/><label htmlFor="password">Parola</label><input id="password" name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} placeholder="Cel puțin 10 caractere" minLength={10} maxLength={128} required/>{signup && <><label htmlFor="confirmPassword">Confirmă parola</label><input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Scrie parola din nou" required/></>}<button className="auth-submit" disabled={busy}>{busy ? 'Se procesează…' : signup ? 'Creează contul ↗' : 'Intră în cont ↗'}</button><p className="auth-error" role="alert">{error}</p></form><p className="auth-switch">{signup ? 'Ai deja un cont?' : 'Nu ai încă un cont?'} <Link href={signup ? '/login' : '/signup'}>{signup ? 'Intră în cont' : 'Creează unul'}</Link></p></section></main>;
}
