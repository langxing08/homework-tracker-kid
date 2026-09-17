'use client';
import { ParentShell, PageTitle } from '@/components/parent-shell';
import { useTasks } from '@/lib/use-tasks';
import { taskCounts } from '@/lib/tasks';

export default function Points() {
  const { tasks, ready } = useTasks();
  const c = taskCounts(tasks);
  return (
    <ParentShell>
      <PageTitle kicker="Parent view">Points</PageTitle>
      <p className="muted">Earned task points for My Child.</p>
      <section className="app-card card-narrow">
        <h2>Current balance</h2>
        <strong className="points-balance">{ready ? c.points : '—'} pts</strong>
        <div className="task-row">
          <div className="task-meta"><strong>Task completion</strong><small>Mock ledger entry from completed tasks</small></div>
          <strong>+{ready ? c.points : '—'}</strong>
        </div>
        <div className="state">Point redemption will be connected to the server ledger. Children do not see redemption controls.</div>
      </section>
    </ParentShell>
  );
}
