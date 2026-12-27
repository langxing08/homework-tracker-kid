// /guides/homework-contract was merged into /guides/homework-contract-template
// (strat-2026-12-27-564c6968). This route is no longer generated from MDX:
// it exists only to permanently redirect visitors and crawlers to the
// template page. force-dynamic keeps the redirect at the HTTP status level
// (a statically prerendered page would only emit a meta-refresh fallback).
import { permanentRedirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function Page() {
  permanentRedirect('/guides/homework-contract-template');
}
