import Link from 'next/link';
import { ParentShell, PageTitle } from '@/components/parent-shell';

export default function Onboarding() {
  return (
    <ParentShell action={<Link className="btn btn-outline" href="/app">Skip for now</Link>}>
      <div className="narrow-center">
        <PageTitle kicker="Optional setup">Make the child space theirs.</PageTitle>
        <p className="muted">Your parent workspace already has a default child profile. Update the nickname and avatar now or return to it later.</p>
        <form className="app-form">
          <div className="field">
            <label htmlFor="nickname">Child nickname</label>
            <input id="nickname" defaultValue="My Child" />
          </div>
          <div className="field">
            <label htmlFor="avatar">Avatar emoji</label>
            <select id="avatar" defaultValue="🌟">
              <option>🌟</option>
              <option>🐳</option>
              <option>🚀</option>
              <option>🌈</option>
            </select>
          </div>
          <button className="btn btn-primary" type="button">Save profile</button>
        </form>
      </div>
    </ParentShell>
  );
}
