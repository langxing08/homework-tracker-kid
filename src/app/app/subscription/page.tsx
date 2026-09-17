import Link from 'next/link';
import { ParentShell, PageTitle } from '@/components/parent-shell';

export default function Subscription() {
  return (
    <ParentShell action={<Link className="btn btn-outline" href="/app">Back to dashboard</Link>}>
      <PageTitle kicker="Parent controls">Subscription</PageTitle>
      <section className="app-card card-narrow">
        <h2>7-day free period</h2>
        <p className="muted">Your free period does not automatically charge you. Choose a plan when you are ready.</p>
        <div className="pricing">
          <div className="price-card">
            <h3>Basic</h3>
            <div className="price">$9.90 <small>/ month</small></div>
            <p className="muted">Up to 2 children.</p>
            <Link className="btn btn-outline" href="/checkout?plan=basic">Choose Basic</Link>
          </div>
          <div className="price-card featured">
            <h3>Plus</h3>
            <div className="price">$19.90 <small>/ month</small></div>
            <p className="muted">Up to 5 children and templates.</p>
            <Link className="btn btn-primary" href="/checkout?plan=plus">Choose Plus</Link>
          </div>
        </div>
        <p className="price-note">Checkout, PayPal, cancellation, refunds, and entitlement webhooks are not connected in this frontend phase.</p>
      </section>
    </ParentShell>
  );
}
