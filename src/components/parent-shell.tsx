'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useWorkspace } from '@/lib/children';
import { logout, fetchMe } from '@/lib/api-client';
import { AvatarMenu } from '@/components/site-header';

const NAV = [
  { href: '/app/tasks', label: 'Tasks' },
  { href: '/app/progress', label: 'Progress' },
  { href: '/app/points', label: 'Points' },
  { href: '/app/settings', label: 'Settings' },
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

/** Display name for the avatar; null until loaded (no letter flash on first paint). */
function useDisplayName() {
  const { authenticated } = useWorkspace();
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    if (authenticated !== true) return;
    fetchMe()
      .then((me) => setName(me.account?.displayName || me.account?.email || 'Parent'))
      .catch(() => {});
  }, [authenticated]);
  return name;
}

export function ParentShell({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  useAuthGate();
  const name = useDisplayName();
  return (
    <div className="app-shell">
      <a className="skip" href="#app-content">Skip to content</a>
      <header className="app-nav">
        <div className="container app-nav-inner">
          <Link className="brand" href="/">Homework Tracker</Link>
          <nav className="app-nav-links" aria-label="Parent navigation">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}>{item.label}</Link>
            ))}
          </nav>
          {action ? <div className="app-nav-actions">{action}</div> : (name ? <AvatarMenu name={name} /> : <span aria-hidden="true" style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--hearth-border, #e5ddd3)', display: 'inline-block', flex: 'none' }} />)}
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
