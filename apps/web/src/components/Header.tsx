'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { ThemeSelector } from './ThemeSelector';

type HeaderProps = { variant?: 'default' | 'home' };

export function Header({ variant = 'default' }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [name, setName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    api<{ user: { name: string; role: string } }>('/auth/me')
      .then((data) => {
        setName(data.user.name);
        setIsAdmin(data.user.role === 'ADMIN');
      })
      .catch(() => undefined);
  }, []);

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      setName('');
      setIsAdmin(false);
      router.replace('/');
      router.refresh();
    }
  }

  const home = variant === 'home';
  const adminNavigation = name && isAdmin;

  return (
    <header className={`topbar home-header${adminNavigation ? ' admin-header' : ''}`}>
      <Link className="home-brand" href="/" aria-label="Trip Planner, pagina principală">
        <span className="home-brand-mark">T</span><span>TRIP <b>PLANNER</b></span>
      </Link>
      <nav className={adminNavigation ? 'admin-navigation' : undefined} aria-label="Navigare principală">
        {home && adminNavigation ? <>
          <Link className={`admin-mobile-visible${pathname.startsWith('/admin') ? ' active' : ''}`} href="/admin">Cereri de cont</Link>
          <Link className="admin-mobile-visible" href="/explore">Hartă</Link>
          <Link className="admin-mobile-visible" href="/plan-trip">Planificator</Link>
          <Link className="admin-mobile-visible" href="/my-trips">Călătoriile mele</Link>
        </> : home ? <>
          <Link className={`active${adminNavigation ? ' admin-home-nav' : ''}`} href="/">Acasă</Link>
          <a className={adminNavigation ? 'admin-home-nav' : undefined} href="#despre">Despre noi</a>
        </> : <>
          {adminNavigation && <Link className={`admin-mobile-visible${pathname.startsWith('/admin') ? ' active' : ''}`} href="/admin">Cereri de cont</Link>}
          {name && <Link className={`${pathname === '/explore' ? 'active' : ''}${adminNavigation ? ' admin-mobile-visible' : ''}`} href="/explore">{isAdmin ? 'Hartă' : 'Explorează'}</Link>}
          {name && <Link className={`${pathname.startsWith('/plan-trip') || pathname.startsWith('/trips/') ? 'active' : ''}${adminNavigation ? ' admin-mobile-visible' : ''}`} href="/plan-trip">Planificator</Link>}
          {name && <Link className={`${pathname === '/my-trips' ? 'active' : ''}${adminNavigation ? ' admin-mobile-visible' : ''}`} href="/my-trips">Călătoriile mele</Link>}
        </>}
      </nav>
      <div className="account-actions">
        <ThemeSelector />
        {name ? <>
          <span className="account-name">Salut, {name}</span>
          <button className="signup-link" onClick={logout}>Ieșire</button>
        </> : <>
          <Link href="/login">Intră în cont</Link>
          <Link className="signup-link" href="/signup">Creează cont</Link>
        </>}
      </div>
    </header>
  );
}
