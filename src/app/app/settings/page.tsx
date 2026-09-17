import Link from 'next/link';
import { ParentShell, PageTitle } from '@/components/parent-shell';

export default function Settings() {
  return (
    <ParentShell action={<Link className="btn btn-outline" href="/app">Back to dashboard</Link>}>
      <PageTitle kicker="Parent controls">Settings</PageTitle>
      <div className="dashboard-grid">
        <section className="app-card">
          <h2>Child profile</h2>
          <p className="muted">My Child · 🌟</p>
          <Link className="btn btn-outline" href="/app/onboarding">Edit profile</Link>
        </section>
        <section className="app-card">
          <h2>Child access</h2>
          <p className="muted">The child entry is created and controlled by the parent. Real access link and PIN will be supplied by the server.</p>
          <div className="state">Access credentials are not included in mock data.</div>
        </section>
      </div>
    </ParentShell>
  );
}
