import Link from 'next/link';

export default function AuthPlaceholder({ mode }: { mode: 'login' | 'signup' }) {
  const signup = mode === 'signup';
  return (
    <main className="legal">
      <article style={{ textAlign: 'center' }}>
        <p className="kicker">Parent account</p>
        <h1>{signup ? 'Start your free trial' : 'Welcome back'}</h1>
        <p>
          {signup
            ? 'Google sign-in will create your parent workspace and default child automatically.'
            : 'Continue with Google to open your parent workspace.'}
        </p>
        <a
          className="btn btn-primary"
          href={`/api/auth/google/login?redirectTo=${encodeURIComponent('/app/progress')}`}
        >
          Continue with Google
        </a>
        <p className="muted" style={{ fontSize: 13, marginTop: 22 }}>
          7-day free trial. One workspace per Google account. No child accounts required.
        </p>
        {signup && (
          <p className="muted" style={{ fontSize: 13, marginTop: 18 }}>
            New here? See how parents use{' '}
            <Link href="/guides/homework-reward-chart">homework reward charts</Link> and{' '}
            <Link href="/guides/token-economy-for-kids">token economies for kids</Link> to make
            homework stick &mdash; free guides, no signup needed. Or build one right now with the free{' '}
            <Link href="/tools/reward-chart-generator">reward chart generator</Link>.
          </p>
        )}
        <Link href="/" className="btn btn-outline" style={{ marginTop: 10 }}>
          Back to home
        </Link>
      </article>
    </main>
  );
}
