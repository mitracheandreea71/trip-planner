'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { Reveal } from '../../components/Reveal';
import { Skeleton } from '../../components/Skeleton';
import { api } from '../../lib/api';
import styles from './admin.module.css';

type RegistrationRequest = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

type ApprovedUser = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  isActive: boolean;
};

type Access = 'checking' | 'admin' | 'denied';

export default function AdminPage() {
  const [access, setAccess] = useState<Access>('checking');
  const [requests, setRequests] = useState<RegistrationRequest[]>([]);
  const [users, setUsers] = useState<ApprovedUser[]>([]);
  const [busyId, setBusyId] = useState('');
  const [loading, setLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api<{ user: { role: string } }>('/auth/me')
      .then(({ user }) => {
        if (active) setAccess(user.role === 'ADMIN' ? 'admin' : 'denied');
      })
      .catch(() => {
        if (active) setAccess('denied');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (access !== 'admin') return;
    let active = true;
    setLoading(true);
    setUsersLoading(true);
    Promise.all([
      api<{ requests: RegistrationRequest[] }>('/admin/registration-requests'),
      api<{ users: ApprovedUser[] }>('/admin/users'),
    ])
      .then(([{ requests: pending }, { users: approved }]) => {
        if (active) {
          setRequests(pending);
          setUsers(approved);
        }
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Nu s-au putut încărca cererile.');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setUsersLoading(false);
        }
      });
    return () => { active = false; };
  }, [access]);

  async function handleRequest(id: string, action: 'approve' | 'reject') {
    setBusyId(id);
    setError('');
    setMessage('');
    try {
      if (action === 'approve') {
        const result = await api<{ user: ApprovedUser }>(
          `/admin/registration-requests/${encodeURIComponent(id)}/approve`,
          { method: 'POST' },
        );
        setUsers((current) => [result.user, ...current]);
      } else {
        await api(`/admin/registration-requests/${encodeURIComponent(id)}/reject`, { method: 'POST' });
      }
      setRequests((current) => current.filter((request) => request.id !== id));
      setMessage(action === 'approve' ? 'Contul a fost aprobat.' : 'Cererea a fost respinsă.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Cererea nu a putut fi procesată.');
    } finally {
      setBusyId('');
    }
  }

  async function deactivateUser(id: string) {
    setBusyId(id);
    setError('');
    setMessage('');
    try {
      await api(`/admin/users/${encodeURIComponent(id)}/deactivate`, { method: 'POST' });
      setUsers((current) => current.map((user) => user.id === id ? { ...user, isActive: false } : user));
      setMessage('Utilizatorul a fost dezactivat.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Utilizatorul nu a putut fi dezactivat.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.container}>
          <span className={styles.eyebrow}>TRIP PLANNER · ADMINISTRATOR</span>
          <h1 className={styles.title}>Cereri de înregistrare</h1>
          <p className={styles.intro}>Aprobă cererile pentru a crea conturile utilizatorilor.</p>

          {access === 'checking' && <p className={styles.notice}>Se verifică accesul…</p>}
          {access === 'denied' && (
            <section className={styles.notice}>
              <p>Pagina este disponibilă doar administratorului.</p>
              <Link href="/login">Intră în cont</Link>
            </section>
          )}
          {access === 'admin' && error && <p className={styles.error} role="alert">{error}</p>}
          {access === 'admin' && message && <p className={styles.success} role="status">{message}</p>}
          {access === 'admin' && (
            <Reveal>
              <section className={styles.card}>
                <h2 className={styles.sectionTitle}>Cereri în așteptare</h2>
                {loading ? (
                  <ul className={styles.list} role="status" aria-label="Se încarcă cererile">
                    {[0, 1].map((item) => (
                      <li className={styles.request} key={item}>
                        <div className={styles.skeletonDetails}>
                          <Skeleton className="skeleton-line skeleton-line-title" />
                          <Skeleton className="skeleton-line skeleton-line-short" />
                          <Skeleton className="skeleton-line" />
                        </div>
                        <div className={styles.actions} aria-hidden="true">
                          <Skeleton className="skeleton-button" />
                          <Skeleton className="skeleton-button" />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : requests.length === 0 ? (
                  <p className={styles.notice}>Nu există cereri în așteptare.</p>
                ) : (
                  <ul className={styles.list}>
                    {requests.map((request) => (
                      <li className={styles.request} key={request.id}>
                        <div>
                          <strong>{request.name}</strong>
                          <span>{request.email}</span>
                          <small>{new Date(request.createdAt).toLocaleString('ro-RO')}</small>
                        </div>
                        <div className={styles.actions}>
                          <button
                            className={styles.approve}
                            disabled={busyId === request.id}
                            onClick={() => handleRequest(request.id, 'approve')}
                          >
                            Aprobă
                          </button>
                          <button
                            className={styles.reject}
                            disabled={busyId === request.id}
                            onClick={() => handleRequest(request.id, 'reject')}
                          >
                            Respinge
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </Reveal>
          )}

          {access === 'admin' && (
            <Reveal>
              <section className={styles.card}>
                <h2 className={styles.sectionTitle}>Utilizatori aprobați</h2>
                {usersLoading ? (
                  <ul className={styles.list} role="status" aria-label="Se încarcă utilizatorii aprobați">
                    {[0, 1].map((item) => (
                      <li className={styles.request} key={item}>
                        <div className={styles.skeletonDetails}>
                          <Skeleton className="skeleton-line skeleton-line-title" />
                          <Skeleton className="skeleton-line skeleton-line-short" />
                          <Skeleton className="skeleton-line" />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : users.length === 0 ? (
                  <p className={styles.notice}>Nu există utilizatori aprobați.</p>
                ) : (
                  <ul className={styles.list}>
                    {users.map((user) => (
                      <li className={styles.request} key={user.id}>
                        <div>
                          <strong>{user.name}</strong>
                          <span>{user.email}</span>
                          <small>
                            {new Date(user.createdAt).toLocaleString('ro-RO')} · {user.isActive ? 'Activ' : 'Dezactivat'}
                          </small>
                        </div>
                        {user.isActive && (
                          <div className={styles.actions}>
                            <button
                              className={styles.reject}
                              disabled={busyId === user.id}
                              onClick={() => deactivateUser(user.id)}
                            >
                              Dezactivează
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </Reveal>
          )}
        </div>
      </main>
    </>
  );
}
