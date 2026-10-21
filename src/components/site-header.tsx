'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { logout } from '@/lib/api-client';

const NAV: [string, string][] = [
  ['#how', 'How it works'],
  ['#features', 'Features'],
  ['#pricing', 'Pricing'],
  ['#faq', 'FAQ'],
  ['/guides', 'Guides'],
  ['/tools', 'Free tools'],
];

/** Letter avatar circle derived from the display name (or email) initial. */
export function Avatar({ name, onClick, size = 34 }: { name: string; onClick?: () => void; size?: number }) {
  const letter = (name || '?').trim().charAt(0).toUpperCase() || '?';
  const hue = [...((name || '?'))].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <button
      type="button"
      className="avatar"
      onClick={onClick}
      aria-label={onClick ? 'Account menu' : undefined}
      style={{
        width: size,
        height: size,
        minHeight: size,
        minWidth: size,
        borderRadius: '50%',
        border: 'none',
        cursor: onClick ? 'pointer' : 'default',
        background: `hsl(${hue} 45% 45%)`,
        color: '#fff',
        font: `600 ${Math.round(size * 0.45)}px var(--font-body, system-ui)`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
        flex: 'none',
      }}
    >
      {letter}
    </button>
  );
}

/** Signed-in avatar menu: Open workspace / Settings / Sign out. */
export function AvatarMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="avatar-menu" ref={ref} style={{ position: 'relative' }}>
      <Avatar name={name} onClick={() => setOpen((v) => !v)} />
      {open && (
        <div
          className="avatar-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            background: '#fff',
            border: '1px solid var(--hearth-border, #e5ddd3)',
            borderRadius: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,.12)',
            minWidth: 180,
            padding: '6px 0',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ padding: '8px 14px', fontSize: 13, color: 'var(--hearth-muted, #8a7f72)', borderBottom: '1px solid var(--hearth-border, #e5ddd3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220 }}>{name}</div>
          <a href="/app/progress" style={{ padding: '9px 14px', fontSize: 14, color: 'inherit', textDecoration: 'none' }}>Workspace</a>
          <a href="/app/settings" style={{ padding: '9px 14px', fontSize: 14, color: 'inherit', textDecoration: 'none' }}>Settings</a>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '9px 14px', fontSize: 14, textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: '#b3261e' }}
            onClick={() => { void logout().then(() => { window.location.href = '/'; }); }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Marketing site header. On narrow screens the inline navigation is replaced by a
 * hamburger button that reveals the same links, so no destination is unreachable.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  // null = auth check in flight; string = signed in (name); false = signed out.
  const [name, setName] = useState<string | null | false>(null);

  // Signed in → avatar menu; otherwise a single "Log in" link straight to Google.
  // While the check is in flight we render a neutral placeholder so "Log in"
  // never flashes for an already-signed-in visitor.
  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : Promise.resolve(null)))
      .then((d: unknown) => {
        const data = d as { account?: { displayName?: string | null; email?: string | null } } | null;
        const acct = data?.account;
        setName(acct ? acct.displayName || acct.email || 'Parent' : false);
      })
      .catch(() => setName(false));
  }, []);

  // Collapse the menu when the viewport grows back to the desktop layout.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 801px)');
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Escape closes the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="container nav">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          Homework Tracker
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          {name === null ? (
            <span aria-hidden="true" style={{ width: 34, height: 14, borderRadius: 7, background: 'var(--hearth-bg, #f4efe8)', display: 'inline-block' }} />
          ) : name ? (
            <>
              <a className="login-link" href="/app/progress">
                Workspace
              </a>
              <AvatarMenu name={name} />
            </>
          ) : (
            <a className="login-link" href="/api/auth/google/login?redirectTo=%2Fapp%2Fprogress">
              Log in
            </a>
          )}
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="container">
        <nav id="site-menu" className="site-menu" hidden={!open} aria-label="Main navigation">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          {name ? (
            <>
              <a href="/app/progress" onClick={() => setOpen(false)}>
                Workspace
              </a>
              <button
                type="button"
                style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: 'inherit', color: '#b3261e', padding: 0 }}
                onClick={() => { void logout().then(() => { window.location.href = '/'; }); }}
              >
                Sign out
              </button>
            </>
          ) : name === false ? (
            <a href="/api/auth/google/login?redirectTo=%2Fapp%2Fprogress" onClick={() => setOpen(false)}>
              Log in
            </a>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
