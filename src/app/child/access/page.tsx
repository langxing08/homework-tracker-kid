'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ensureFamilyStore, childByToken } from '@/lib/children';

export default function ChildAccess() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  function submit() {
    if (!/^\d{6}$/.test(pin)) { setError(true); return; }
    // real per-child PIN check: the entry token 'demo' maps to the parent's active child
    ensureFamilyStore(window.localStorage);
    const child = childByToken(window.localStorage, 'demo');
    if (!child || child.pin !== pin) {
      setError(true);
      return;
    }
    setError(false);
    router.push(`/child/${child.id}/tasks`);
  }

  return <main className="child-shell"><div className="container legal"><article style={{maxWidth:520,textAlign:'center'}}><div className="child-avatar" style={{margin:'0 auto 20px'}}>🌟</div><p className="kicker" style={{color:'var(--lilac-primary)'}}>Parent-created child space</p><h1 className="serif">Enter your child space</h1><p className="muted">Use the access link and shared PIN provided by your parent. Children cannot create independent accounts.</p><form className="app-form" style={{textAlign:'left'}} onSubmit={(event) => { event.preventDefault(); submit(); }}><div className="field"><label htmlFor="pin">6-digit PIN</label><input id="pin" inputMode="numeric" maxLength={6} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g,''))} autoComplete="off" /></div>{error && <p style={{color:'var(--attention)',fontSize:13,margin:0}}>That PIN doesn’t match. Ask your parent for the 6 digits they set for you.</p>}<button className="btn" style={{background:'var(--lilac-primary)',color:'#fff'}} type="submit">Continue</button></form><Link href="/" className="muted" style={{display:'inline-block',marginTop:22}}>Return to home</Link></article></div></main>;
}
