import Link from 'next/link';
import { ParentShell, PageTitle } from '@/components/parent-shell';

export default function Redeem() {
  return (
    <ParentShell action={<Link className="btn btn-outline" href="/app">Back to dashboard</Link>}>
      <div className="narrow-center">
        <PageTitle kicker="Parent control">Redeem points</PageTitle>
        <p className="muted">This action is parent-only and deducts points from the server-confirmed balance.</p>
        <form className="app-form">
          <div className="field">
            <label htmlFor="amount">Points to redeem</label>
            <input id="amount" type="number" min="1" placeholder="e.g. 50" />
          </div>
          <div className="field">
            <label htmlFor="note">Note (optional)</label>
            <textarea id="note" maxLength={100} rows={3} placeholder="Describe the parent-set reward" />
          </div>
          <div className="state">Before balance and after balance will appear after the server validates the redemption.</div>
          <button className="btn btn-primary" type="button">Confirm redemption</button>
        </form>
      </div>
    </ParentShell>
  );
}
