'use client';

import Link from 'next/link';
import { today, weekEnd, weekStart } from '@/lib/mock-data';
import { groupChildTasks, progressPercent, taskCounts, type Task } from '@/lib/tasks';
import { earnLedger, flatLedger, loadRedemptions } from '@/lib/points-ledger';
import { loadStars } from '@/lib/progress';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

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
  const [redemptions, setRedemptions] = useState<import('@/lib/points-ledger').LedgerEntry[]>([]);
  const [stars, setStars] = useState<Record<string, string>>({});
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    fetch('/api/child/tasks', { cache: 'no-store' }).then(async (r) => {
      if (r.status === 401) { setAuthed(false); return; }
      const d = (await r.json()) as { child: ChildMe; tasks: Task[] };
      setMe(d.child); setTasks(d.tasks); setAuthed(true);
    }).catch(() => setAuthed(false));
    setRedemptions(loadRedemptions(window.localStorage));
    setStars(loadStars(me?.id));
  }, [me?.id]);

  useEffect(() => { if (!celebrate) return; const timer = window.setTimeout(() => setCelebrate(null), 2400); return () => window.clearTimeout(timer); }, [celebrate]);

  const balance = useMemo(
    () => flatLedger(earnLedger(tasks, stars, todayStr), redemptions).balance,
    [tasks, stars, redemptions, todayStr],
  );
  const groups = useMemo(() => groupChildTasks(tasks, today, weekStart, weekEnd), [tasks]);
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
      }
    } finally {
      setBusy(null);
    }
  }

  useEffect(() => { if (authed === false) router.replace('/child/access'); }, [authed, router]);

  if (authed === false) return null;
  if (authed === null || !me) return <div className="child-shell"><main className="child-main"><div className="container"><div className="state">Loading your tasks…</div></div></main></div>;

  async function exit() {
    await fetch('/api/child/logout', { method: 'POST' }).catch(() => null);
    router.replace('/child/access');
  }

  return <div className="child-shell"><main className="child-main"><div className="container"><div className="child-layout"><section className="child-card"><div className="child-list">{visible.length===0?<div className="child-empty"><h2>All clear</h2><p>You have no tasks waiting here.</p></div>:<>{view==='today'&&groups.needsAttention.length>0&&<div className="child-section"><h3><span>Needs attention</span><span>{groups.needsAttention.length}</span></h3>{groups.needsAttention.map(t=><TaskRow task={t} onComplete={(id)=>void onComplete(id)} key={t.id}/>)}</div>}{view==='today'?<div className="child-section"><h3><span>Today</span><span>{groups.today.length}</span></h3>{groups.today.map(t=><TaskRow task={t} onComplete={(id)=>void onComplete(id)} key={t.id}/>)}</div>:weekDays.map(([date, dayTasks])=><div className="child-section" key={date}><h3><span>{formatTaskDate(date)}</span><span>{dayTasks.length}</span></h3>{dayTasks.map(t=><TaskRow task={t} onComplete={(id)=>void onComplete(id)} key={t.id}/>)}</div>)}</>}</div></section><aside className="child-side"><div className="child-card"><div className="child-tabs" role="tablist"><button className={view==='today'?'active':''} onClick={()=>setView('today')} role="tab" aria-selected={view==='today'}>Today</button><button className={view==='week'?'active':''} onClick={()=>setView('week')} role="tab" aria-selected={view==='week'}>This week</button></div><h2>{view==='today'?'Today progress':'Weekly progress'}</h2><div className="progress-ring">{progressPercent(view==='today'?groups.today:tasks)}%</div><div className="progress-bar"><span style={{width:`${progressPercent(view==='today'?groups.today:tasks)}%`}}/></div><p className="muted">{(view==='today'?groups.today:tasks).filter(t=>t.status==='completed').length} of {(view==='today'?groups.today:tasks).length} done</p><p className="muted">Earned {view==='today'?'today':'this week'}: {(view==='today'?groups.today:tasks).filter(t=>t.status==='completed').reduce((sum,t)=>sum+t.points,0)} pts</p></div><div className="child-card child-account"><div className="child-brand"><div className="child-avatar">{me.avatar_emoji || '🌟'}</div><div><strong>{me.nickname}</strong><small className="child-points-total">{balance} pts</small></div><Link className="btn-quiet" href="" onClick={(e) => { e.preventDefault(); void exit(); }}>Exit</Link></div></div></aside></div>{celebrate && <div className="celebrate" role="status" aria-live="polite" onClick={() => setCelebrate(null)}><div className="celebrate-card"><div className="celebrate-badge">✓</div><h2>Great job!</h2><p>You finished <b>{celebrate.title}</b></p><div className="celebrate-pts">+{celebrate.points} pts earned</div><div className="celebrate-sparks" aria-hidden="true"><span>⭐</span><span>🎉</span><span>✨</span><span>🎈</span><span>🌟</span><span>🎊</span></div></div></div>}</div></main></div>;
}
