'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const NAV: [string, string][] = [
  ['#how', 'How it works'],
  ['#features', 'Features'],
  ['#pricing', 'Pricing'],
  ['#faq', 'FAQ'],
];

/**
 * Marketing site header. On narrow screens the inline navigation is replaced by a
 * hamburger button that reveals the same links, so no destination is unreachable.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);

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
          <Link className="login-link" href="/login">
            Continue with Google
          </Link>
          <Link className="btn btn-primary" href="/signup">
            Start your free period
          </Link>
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
          <Link href="/login" onClick={() => setOpen(false)}>
            Continue with Google
          </Link>
          <Link href="/signup" onClick={() => setOpen(false)}>
            Start your free period
          </Link>
        </nav>
      </div>
    </header>
  );
}
