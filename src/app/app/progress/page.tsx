'use client';
import Link from 'next/link';
import { ParentShell, PageTitle } from '@/components/parent-shell';
import { useTasks } from '@/lib/use-tasks';
import { progressPercent, taskCounts } from '@/lib/tasks';

export default function Progress() {
  const { tasks, ready } = useTasks();
  const c = taskCounts(tasks);
  return (
    <ParentShell>
      <PageTitle kicker="Parent view">Progress</PageTitle>
      <p className="muted">A quick view of My Child’s current week.</p>
      {!ready ? <div className="state">Loading progress…</div> : <>
        <div className="stats">
          <div className="stat"><strong>{c.completed} / {c.total}</strong><span className="muted">Completed</span></div>
          <div className="stat"><strong>{progressPercent(tasks)}%</strong><span className="muted">Completion rate</span></div>
          <div className="stat"><strong>{c.overdue}</strong><span className="muted">Needs attention</span></div>
        </div>
        <section className="app-card">
          <h2>Weekly progress</h2>
          <div className="progress-bar"><span style={{ width: `${progressPercent(tasks)}%`, background: 'var(--hearth-primary)' }} /></div>
          <p className="muted">{c.completed} of {c.total} tasks completed this week.</p>
          <div className="state">Star-giving and streak rewards will be connected to server-confirmed progress in a later phase.</div>
        </section>
      </>}
    </ParentShell>
  );
}
