'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { checkoutApi, fetchSubscription, upgradeApi, switchApi, type SubscriptionInfo } from '@/lib/api-client';

/** Outcome the Waffo hosted checkout hands back to /checkout via query params. */
export type CheckoutReturnStatus = 'cancelled' | 'failed' | 'paid';

export default function CheckoutClient({ plan, billing, topupDone, returnStatus }: { plan: string; billing: string; topupDone?: boolean; returnStatus?: CheckoutReturnStatus }) {
  const isPlus = plan === 'plus';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sub, setSub] = useState<SubscriptionInfo | null>(null);
  const [autoRenew, setAutoRenew] = useState(true);

  useEffect(() => {
    void fetchSubscription().then(setSub).catch(() => setSub(null));
  }, []);

  const isUpgrade = sub?.tier === 'basic' && isPlus;
  const isCycleSwitch = sub?.plan === 'monthly' && billing === 'annual';

  // Annual upgrade step 2: the top-up hosted page sent the parent back to
  // /checkout?topup=done. With Waffo the webhook usually grants the tier
  // before this runs, in which case no second link returns and the parent
  // simply sees the confirmation state below.
  useEffect(() => {
    if (!topupDone) return;
    void (async () => {
      try {
        const r = await upgradeApi('annual');
        const url = r.topUpUrl || r.approveUrl;
        if (url) window.location.href = url;
      } catch {
        /* user can retry via button */
      }
    })();
  }, [topupDone]);

  async function pay() {
    setBusy(true); setError('');
    try {
      // Cycle switch: current monthly subscriber choosing any annual plan —
      // $0 today, annual starts when the current month ends (the server does
      // cancel + new purchase in one Waffo flow).
      if (isCycleSwitch) {
        const r = await switchApi(isPlus ? 'plus' : 'basic');
        window.location.href = r.approveUrl;
        return;
      }
      // Fresh purchase and Basic→Plus upgrade both end on the Waffo hosted
      // checkout page — card details never touch this site.
      const r = isUpgrade
        ? await upgradeApi(billing as 'monthly' | 'annual')
        : await checkoutApi({ plan: isPlus ? 'plus' : 'basic', billing: billing as 'monthly' | 'annual', autoRenew });
      // An annual upgrade may return the top-up hosted link first; a fresh
      // checkout returns the hosted checkout link directly.
      const hostedUrl = ('topUpUrl' in r && r.topUpUrl) || r.approveUrl;
      if (hostedUrl) { window.location.href = hostedUrl; return; }
      setError('No payment link returned. Please try again.');
    } catch (e) {
      setError(e instanceof Error && (e.message === 'waffo_not_configured' || e.message === 'paypal_not_configured')
        ? 'Payments are not connected yet.'
        : e instanceof Error && e.message === 'switch_pending'
        ? 'Your switch to annual is already in progress.'
        : 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  }

  const price = isPlus
    ? billing === 'annual' ? '$199/year' : '$19.90/month'
    : billing === 'annual' ? '$99/year' : '$9.90/month';
  const isAnnualUpgrade = isUpgrade && sub?.plan === 'annual';
  const renewDate = sub?.currentPeriodEnd
    ? new Date(sub.currentPeriodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'when your current month ends';

  return (
    <main className="legal"><article>
      <p className="kicker">Parent checkout</p>
      <h1>{isPlus ? 'Plus plan' : 'Basic plan'}</h1>
      {returnStatus === 'cancelled' && (
        <p className="muted" role="status">Payment cancelled — you were not charged. Pick a plan again whenever you&apos;re ready.</p>
      )}
      {returnStatus === 'failed' && (
        <p className="form-error" role="status">Your payment didn&apos;t go through — you have not been charged. Please try again.</p>
      )}
      {returnStatus === 'paid' && (
        <p className="muted" role="status">Payment received — your plan activates automatically within a few moments.</p>
      )}
      <div className="app-card">
        <h2>{price}</h2>
        <p className="muted">
          {isCycleSwitch
            ? isUpgrade
              ? `Plus benefits start today — your remaining paid days carry over. Annual billing ($199/year) starts on ${renewDate}, when the first charge happens. No double charge.`
              : `Your current month keeps running as-is. Annual billing ($99/year) starts on ${renewDate}, when the first charge happens. No double charge.`
            : isUpgrade
            ? 'Upgrading from Basic: Plus starts today, covered by your current month. Your next billing date stays the same — from then you are charged the Plus rate ($19.90/month).'
            : 'The 7-day free trial does not automatically charge you. Paid plans renew automatically only after an active purchase and explicit confirmation.'}
        </p>
        {isAnnualUpgrade && (
          <p className="muted">You&apos;ll pay a one-time top-up for your remaining whole months — any leftover partial month is on us.</p>
        )}
        {topupDone && (
          <p className="muted" role="status">Top-up received. Finishing your upgrade…</p>
        )}
        {!isCycleSwitch && !isUpgrade && (
          <label className="autorenew-row" style={{ display: 'flex', gap: 8, alignItems: 'flex-start', margin: '12px 0' }}>
            <input type="checkbox" checked={autoRenew} onChange={(e) => setAutoRenew(e.target.checked)} style={{ marginTop: 3 }} />
            <span style={{ fontSize: 14 }}>
              Automatic payments — renew at the end of each billing period.
              {!autoRenew && <span className="muted"> One-time purchase — access until {renewDate !== 'when your current month ends' ? renewDate : 'the period ends'}, no further charges.</span>}
            </span>
          </label>
        )}
        <button className="btn btn-primary" type="button" disabled={busy} onClick={() => void pay()}>
          {busy ? 'Connecting…' : isCycleSwitch ? (isUpgrade ? 'Upgrade to Plus' : 'Switch to annual') : isUpgrade ? 'Upgrade to Plus' : `Continue with Waffo — ${price}`}
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>
      <p className="muted" style={{ marginTop: 16 }}>Secure payment on Waffo&apos;s hosted checkout page — your card details never touch this site. Cancel anytime — you keep access until the end of your billing period.</p>
      <Link className="btn btn-outline" style={{ marginTop: 20 }} href="/#pricing">Back to plans</Link>
    </article></main>
  );
}
