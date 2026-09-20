'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ChildAccess() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  function submit() {
    if (!/^\d{6}$/.test(pin)) { setError(true); return; }
    setError(false);
    router.push('/child/demo/tasks');
  }
  return <main className="child-shell"><div className="container legal"><article style={{maxWidth:520,textAlign:'center'}}><div className="child-avatar" style={{margin:'0 auto 20px'}}>🌟</div><p className="kicker" style={{color:'var(--lilac-primary)'}}>Parent-created child space</p><h1 className="serif">Enter your child space</h1><p className="muted">Use the access link and shared PIN provided by your parent. Children cannot create independent accounts.</p><form className="app-form" style={{textAlign:'left'}} onSubmit={(event) => { event.preventDefault(); submit(); }}><div className="field"><label htmlFor="pin">6-digit PIN</label><input id="pin" inputMode="numeric" maxLength={6} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g,''))} autoComplete="off" /></div>{error && <p style={{color:'var(--attention)',fontSize:13,margin:0}}>Please enter the 6-digit PIN your parent shared with you.</p>}<button className="btn" style={{background:'var(--lilac-primary)',color:'#fff'}} type="submit">Continue</button></form><Link href="/" className="muted" style={{display:'inline-block',marginTop:22}}>Return to home</Link></article></div></main>;
}
