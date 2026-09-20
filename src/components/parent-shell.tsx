'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/app', label: 'Dashboard' },
  { href: '/app/tasks', label: 'Tasks' },
  { href: '/app/progress', label: 'Progress' },
  { href: '/app/points', label: 'Points' },
  { href: '/app/subscription', label: 'Subscription' },
  { href: '/app/settings', label: 'Settings' },
];

function isCurrent(pathname: string, href: string) {
  if (href === '/app') return pathname === '/app';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function ParentShell({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  const pathname = usePathname();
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
          <div className="app-nav-actions">
            {action ?? <Link className="btn btn-primary" href="/app/tasks/new">Add task</Link>}
          </div>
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
