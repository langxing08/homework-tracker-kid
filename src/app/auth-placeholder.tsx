import Link from 'next/link';

export default function AuthPlaceholder({ mode }: { mode: 'login' | 'signup' }) {
  const signup = mode === 'signup';
  return <main className="legal"><article style={{ textAlign: 'center' }}><p className="kicker">Parent account</p><h1>{signup ? 'Start your free period' : 'Welcome back'}</h1><p>{signup ? 'Google sign-in will create your parent workspace and default child automatically.' : 'Continue with Google to open your parent workspace.'}</p><button className="btn btn-primary" type="button">Continue with Google</button><p className="muted" style={{ fontSize: 13, marginTop: 22 }}>Authentication is a frontend placeholder. No real account or credential is created.</p><Link href="/" className="btn btn-outline" style={{ marginTop: 10 }}>Back to home</Link></article></main>;
}
