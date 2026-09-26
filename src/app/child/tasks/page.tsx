'use client';

import Link from 'next/link';
import { groupChildTasks, progressPercent, taskCounts, type Task } from '@/lib/tasks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ptToday } from '@/lib/tz';

function formatTaskDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
}

function TaskRow({ task, onComplete, justCompleted }: { task: Task; onComplete: (id: string) => void; justCompleted?: boolean }) {
  const complete = task.status === 'completed';
  const time = ('endTime' in task && task.endTime ? `${task.taskTime}–${(task as Task & { endTime?: string }).endTime}` : (task.taskTime ?? ''));
  const meta = [task.subject, task.type === 'class' ? 'Class' : 'Homework', time].filter(Boolean).join(' · ');
  return <div className={`child-row ${complete ? 'is-complete' : ''} ${justCompleted ? 'just-completed' : ''}`}>{justCompleted && <span className="task-confetti" aria-hidden="true">🎉</span>}<button className={`check ${complete ? 'done' : ''}`} aria-label={complete ? `${task.title} completed` : `Mark ${task.title} complete`} onClick={() => !complete && onComplete(task.id)}/><div className="child-row-content"><small className="child-row-meta">{meta}</small><strong>{task.title}</strong>{task.description && <small className="child-row-desc">{task.description}</small>}</div><span className={`status ${complete ? 'completed' : ''}`}>{complete ? '✓ Completed' : `+${task.points} pts`}</span></div>;
}

interface ChildMe { id: string; nickname: string; avatar_emoji: string }

export default function ChildTasks() {
  const router = useRouter();
  const [me, setMe] = useState<ChildMe | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [view, setView] = useState<'today'|'week'>('today');
  const [busy, setBusy] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState<{ title: string; points: number } | null>(null);
  const [balance, setBalance] = useState(0);
  const [locked, setLocked] = useState(false);
  const balanceRef = useRef(0);
  const suppressStar = useRef(0);
  const todayStr = useMemo(() => ptToday(), []);
  const weekStartStr = useMemo(() => {
    const d = new Date(`${todayStr}T00:00:00Z`);
    const dow = d.getUTCDay();
    return new Date(d.setUTCDate(d.getUTCDate() + (dow === 0 ? -6 : 1 - dow))).toISOString().slice(0, 10);
  }, [todayStr]);
  const weekEndStr = useMemo(() => new Date(new Date(`${weekStartStr}T00:00:00Z`).getTime() + 6 * 86400000).toISOString().slice(0, 10), [weekStartStr]);

  useEffect(() => {
    fetch('/api/child/tasks', { cache: 'no-store' }).then(async (r) => {
      if (r.status === 401) { setAuthed(false); return; }
      const d = (await r.json()) as { child: ChildMe; tasks: Task[]; balance: number; locked?: boolean };
      setMe(d.child); setTasks(d.tasks); setBalance(d.balance ?? 0); balanceRef.current = d.balance ?? 0;
      if (typeof d.locked === 'boolean') setLocked(d.locked);
      setAuthed(true);
    }).catch(() => setAuthed(false));
  }, []);

  useEffect(() => { if (!celebrate) return; const timer = window.setTimeout(() => setCelebrate(null), 2400); return () => window.clearTimeout(timer); }, [celebrate]);

  const groups = useMemo(() => groupChildTasks(tasks, todayStr, weekStartStr, weekEndStr), [tasks]);
  const weekDays = useMemo(() => {
    const byDate = new Map<string, Task[]>();
    groups.thisWeek.forEach((task) => {
      if (!byDate.has(task.taskDate)) byDate.set(task.taskDate, []);
      byDate.get(task.taskDate)!.push(task);
    });
    return [...byDate.entries()];
  }, [groups.thisWeek]);
  const visible = view === 'today' ? [...groups.needsAttention, ...groups.today] : [...groups.needsAttention, ...groups.thisWeek];
  const counts = taskCounts(tasks);

  async function onComplete(id: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/child/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      });
      if (res.ok) {
        const d = (await res.json()) as { task: Task };
        setTasks((prev) => prev.map((t) => t.id === id ? d.task : t));
        setCelebrate({ title: d.task.title, points: d.task.points });
        setBalance((b) => b + d.task.points);
        balanceRef.current += d.task.points;
        suppressStar.current = Date.now();
      } else if (res.status === 403) {
        setLocked(true);
      }
    } finally {
      setBusy(null);
    }
  }

  useEffect(() => { if (authed === false) router.replace('/child/access'); }, [authed, router]);

  // reminder polling: every 30s + on focus (design/11);
  // same cycle also refreshes tasks + balance + lock state so parent-side
  // changes (new tasks, give-star, redeem, subscription lock) reach an open
  // child page within 30s.
  const [reminder, setReminder] = useState<{ id: string; message: string } | null>(null);
  useEffect(() => {
    if (authed !== true) return;
    let alive = true;
    async function poll() {
      try {
        const r = await fetch('/api/child/reminders', { cache: 'no-store' });
        if (r.status === 401) return;
        const d = (await r.json()) as { reminders: { id: string; message: string }[] };
        if (alive) setReminder(d.reminders?.[0] ?? null);
      } catch { /* offline */ }
      try {
        const r = await fetch('/api/child/tasks', { cache: 'no-store' });
        if (!r.ok || !alive) return;
        const d = (await r.json()) as { tasks: Task[]; balance: number; locked?: boolean };
        const prevBalance = balanceRef.current;
        setTasks(d.tasks);
        setBalance(d.balance ?? 0);
        balanceRef.current = d.balance ?? 0;
        if (typeof d.locked === 'boolean') setLocked(d.locked);
        if (d.balance > prevBalance && Date.now() - suppressStar.current > 3000) {
          setCelebrate({ title: 'You got a star from your parent! 🌟', points: d.balance - prevBalance });
        }
      } catch { /* offline */ }
    }
    void poll();
    const t = setInterval(poll, 30_000);
    window.addEventListener('focus', poll);
    return () => { alive = false; clearInterval(t); window.removeEventListener('focus', poll); };
  }, [authed]);

  async function dismissReminder() {
    const id = reminder?.id;
    setReminder(null);
    if (id) await fetch('/api/child/reminders/ack', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }),
    }).catch(() => null);
  }

  if (authed === false) return null;
  if (authed === null || !me) return <div className="child-shell"><main className="child-main"><div className="container"><div className="state">Loading your tasks…</div></div></main></div>;

  async function exit() {
    await fetch('/api/child/logout', { method: 'POST' }).catch(() => null);
    router.replace('/child/access');
  }

  return <div className="child-shell"><main className="child-main"><div className="container">{locked && <div className="child-reminder" role="alert"><span aria-hidden="true">🔒</span> Checking off tasks is paused — ask your parent to renew the subscription to earn points again.</div>}{reminder && <div className="child-reminder" role="alert"><span aria-hidden="true">🔔</span> {reminder.message} <button type="button" className="child-reminder-x" aria-label="Dismiss reminder" onClick={() => void dismissReminder()}>×</button></div>}<div className="child-layout"><section className="child-card"><div className="child-list">{visible.length===0?<div className="child-empty"><h2>All clear</h2><p>You have no tasks waiting here.</p></div>:<>{view==='today'&&groups.needsAttention.length>0&&<div className="child-section"><h3><span>Needs attention</span><span>{groups.needsAttention.length}</span></h3>{groups.needsAttention.map(t=><TaskRow task={t} onComplete={(id)=>void onComplete(id)} key={t.id}/>)}</div>}{view==='today'?<div className="child-section"><h3><span>Today</span><span>{groups.today.length}</span></h3>{groups.today.map(t=><TaskRow task={t} onComplete={(id)=>void onComplete(id)} key={t.id}/>)}</div>:weekDays.map(([date, dayTasks])=><div className="child-section" key={date}><h3><span>{formatTaskDate(date)}</span><span>{dayTasks.length}</span></h3>{dayTasks.map(t=><TaskRow task={t} onComplete={(id)=>void onComplete(id)} key={t.id}/>)}</div>)}</>}</div></section><aside className="child-side"><div className="child-card"><div className="child-tabs" role="tablist"><button className={view==='today'?'active':''} onClick={()=>setView('today')} role="tab" aria-selected={view==='today'}>Today</button><button className={view==='week'?'active':''} onClick={()=>setView('week')} role="tab" aria-selected={view==='week'}>This week</button></div><h2>{view==='today'?'Today progress':'Weekly progress'}</h2><div className="progress-ring">{progressPercent(view==='today'?groups.today:tasks)}%</div><div className="progress-bar"><span style={{width:`${progressPercent(view==='today'?groups.today:tasks)}%`}}/></div><p className="muted">{(view==='today'?groups.today:tasks).filter(t=>t.status==='completed').length} of {(view==='today'?groups.today:tasks).length} done</p><p className="muted">Earned {view==='today'?'today':'this week'}: {(view==='today'?groups.today:tasks).filter(t=>t.status==='completed').reduce((sum,t)=>sum+t.points,0)} pts</p></div><div className="child-card child-account"><div className="child-brand"><div className="child-avatar">{me.avatar_emoji || '🌟'}</div><div><strong>{me.nickname}</strong><small className="child-points-total">{balance} pts</small></div><Link className="btn-quiet" href="" onClick={(e) => { e.preventDefault(); void exit(); }}>Exit</Link></div></div></aside></div>{celebrate && <div className="celebrate" role="status" aria-live="polite" onClick={() => setCelebrate(null)}><div className="celebrate-card"><div className="celebrate-badge">✓</div><h2>Great job!</h2><p>You finished <b>{celebrate.title}</b></p><div className="celebrate-pts">+{celebrate.points} pts earned</div><div className="celebrate-sparks" aria-hidden="true"><span>⭐</span><span>🎉</span><span>✨</span><span>🎈</span><span>🌟</span><span>🎊</span></div></div></div>}</div></main></div>;
}
