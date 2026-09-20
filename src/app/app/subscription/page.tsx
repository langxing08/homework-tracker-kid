import { ParentShell, PageTitle } from '@/components/parent-shell';

export default function Subscription() {
  return (
    <ParentShell>
      <PageTitle kicker="Parent controls">Subscription</PageTitle>
      <section className="app-card card-narrow">
        <h2>7-day free trial</h2>
        <p className="muted">Your free trial does not automatically charge you. Choose a plan when you are ready.</p>
        <div className="pricing">
          <div className="price-card">
            <h3>Basic</h3>
            <div className="price">$9.90 <small>/ month</small></div>
            <p className="muted">Up to 2 children.</p>
            <button className="btn btn-outline" type="button" disabled title="Available after checkout connects">Choose Basic</button>
          </div>
          <div className="price-card featured">
            <h3>Plus</h3>
            <div className="price">$19.90 <small>/ month</small></div>
            <p className="muted">Up to 5 children and templates.</p>
            <button className="btn btn-primary" type="button" disabled title="Available after checkout connects">Choose Plus</button>
          </div>
        </div>
        <p className="price-note">Checkout, PayPal, cancellation, refunds, and entitlement webhooks are not connected in this frontend phase.</p>
      </section>
    </ParentShell>
  );
}
