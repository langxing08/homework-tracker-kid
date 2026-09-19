'use client';

import Link from 'next/link';
import { today, weekEnd, weekStart } from '@/lib/mock-data';
import { completeTask, groupChildTasks, progressPercent, taskCounts, type Task } from '@/lib/tasks';
import { useTasks } from '@/lib/use-tasks';
import { useMemo, useState } from 'react';

function formatTaskDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
}

function TaskRow({ task, onComplete, showDate = false }: { task: Task; onComplete: (id: string) => void; showDate?: boolean }) {
  const locked = task.type === 'class' && task.scheduled;
  const complete = task.status === 'completed';
  return <div className="child-row"><button className={`check ${complete ? 'done' : ''}`} aria-label={complete ? `${task.title} completed` : `Mark ${task.title} complete`} onClick={() => !locked && !complete && onComplete(task.id)}>{complete ? '✓' : ''}</button><div className="child-row-content"><span className={`type-label type-${task.type}`}>{task.type === 'practice' ? 'Parent practice' : task.type}</span><strong>{task.title}</strong><small>{showDate ? formatTaskDate(task.taskDate) : ''}{showDate && task.taskTime ? ' · ' : ''}{task.taskTime ?? ''}{!showDate ? `${task.subject}${task.taskTime ? ` · ${task.taskTime}` : ''}` : ` · ${task.subject}`}</small></div><span className={`status ${complete ? 'completed' : locked ? 'scheduled' : ''}`}>{complete ? 'Completed' : locked ? 'Available after class' : `+${task.points} pts`}</span></div>
}
export default function ChildTasks(){
  const { tasks, ready, replaceTasks } = useTasks();
  const [view, setView] = useState<'today'|'week'>('today');
  const [error, setError] = useState(false);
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
  function onComplete(id: string) { setError(false); const result = completeTask(tasks, id); replaceTasks(result.tasks); }
  if (!ready) return <div className="child-shell"><main className="child-main"><div className="container"><div className="state">Loading your tasks…</div></div></main></div>;
  return <div className="child-shell"><header className="child-header"><div className="container child-header-inner"><div className="child-brand"><div className="child-avatar">🌟</div><div><strong>My Child</strong><div className="muted">Child space</div></div></div><Link className="btn btn-outline" href="/child/access">Leave child space</Link></div></header><main className="child-main"><div className="container"><div className="child-title"><div><p className="kicker" style={{color:'var(--lilac-primary)'}}>Your school week</p><h1>What’s next?</h1><p className="muted">Thursday, September 24 · {counts.total} tasks this week</p></div><div className="child-tabs" role="tablist"><button className={view==='today'?'active':''} onClick={()=>setView('today')} role="tab" aria-selected={view==='today'}>Today</button><button className={view==='week'?'active':''} onClick={()=>setView('week')} role="tab" aria-selected={view==='week'}>This week</button></div></div>{error && <div className="child-error" role="alert">We couldn’t save that yet. Try again.</div>}<div className="child-layout"><section className="child-card"><div className="child-list">{visible.length===0?<div className="child-empty"><h2>All clear</h2><p>You have no tasks waiting here.</p></div>:<>{view==='today'&&groups.needsAttention.length>0&&<div className="child-section"><h3><span>Needs attention</span><span>{groups.needsAttention.length}</span></h3>{groups.needsAttention.map(t=><TaskRow task={t} onComplete={onComplete} key={t.id}/>)}</div>}{view==='today'?<div className="child-section"><h3><span>Today</span><span>{groups.today.length}</span></h3>{groups.today.map(t=><TaskRow task={t} onComplete={onComplete} key={t.id}/>)}</div>:weekDays.map(([date, dayTasks])=><div className="child-section" key={date}><h3><span>{formatTaskDate(date)}</span><span>{dayTasks.length}</span></h3>{dayTasks.map(t=><TaskRow task={t} onComplete={onComplete} key={t.id} showDate={false}/>)}</div>)}</>}</div></section><aside className="child-side"><div className="child-card"><h2>Weekly progress</h2><div className="progress-ring">{progressPercent(tasks)}%</div><div className="progress-bar"><span style={{width:`${progressPercent(tasks)}%`}}/></div><p className="muted">{counts.completed} of {counts.total} done</p><p className="muted">Earned this week: {counts.points} pts</p></div><div className="child-card"><h2>Keep going</h2><p className="muted">Finish a task to see your progress update.</p></div></aside></div></div></main></div>
}
