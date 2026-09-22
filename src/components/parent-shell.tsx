'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useWorkspace } from '@/lib/children';
import { logout } from '@/lib/api-client';

const NAV = [
  { href: '/app/tasks', label: 'Tasks' },
  { href: '/app/progress', label: 'Progress' },
  { href: '/app/points', label: 'Points' },
  { href: '/app/settings', label: 'Settings' },
  { href: '/app/subscription', label: 'Subscription' },
];

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Redirects to /login when the parent session is absent (client-side guard;
 *  the API remains the authoritative check). */
function useAuthGate() {
  const { authenticated, loading } = useWorkspace();
  const router = useRouter();
  useEffect(() => {
    if (!loading && authenticated === false) router.replace('/login');
  }, [loading, authenticated, router]);
}

export function ParentShell({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  useAuthGate();
  return (
    <div className="app-shell">
      <a className="skip" href="#app-content">Skip to content</a>
      <header className="app-nav">
        <div className="container app-nav-inner">
          <Link className="brand" href="/app">Homework Tracker</Link>
          <nav className="app-nav-links" aria-label="Parent navigation">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}>{item.label}</Link>
            ))}
          </nav>
          {action ? <div className="app-nav-actions">{action}</div> : <button type="button" className="btn-ghost" onClick={() => { void logout().then(() => router.replace('/')); }}>Sign out</button>}
        </div>
      </header>
      <nav className="app-tabbar" aria-label="Parent navigation">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}>{item.label}</Link>
        ))}
      </nav>
      <main className="app-main" id="app-content">
        <div className="container">{children}</div>
      </main>
    </div>
  );
}

export function ParentTabbar({ active }: { active: string }) {
  const pathname = usePathname();
  return (
    <nav className="app-tabbar" aria-label="Parent navigation">
      {NAV.map((item) => (
        <Link key={item.href} href={item.href} aria-current={active ? (isCurrent(pathname, item.href) ? 'page' : undefined) : undefined}>{item.label}</Link>
      ))}
    </nav>
  );
}

export function PageTitle({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return <><p className="kicker">{kicker}</p><h1 className="page-title">{children}</h1></>;
}
