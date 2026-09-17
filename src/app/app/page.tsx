'use client';
import Link from 'next/link';
import { ParentShell, PageTitle } from '@/components/parent-shell';
import { useTasks } from '@/lib/use-tasks';
import { progressPercent, taskCounts } from '@/lib/tasks';

export default function AppDashboard() {
  const { tasks, ready } = useTasks();
  const counts = taskCounts(tasks);
  return (
    <ParentShell>
      <div className="dashboard-head">
        <div>
          <PageTitle kicker="Parent dashboard">Good morning.</PageTitle>
          <p className="muted">Here’s the week at a glance for My Child.</p>
        </div>
        <Link className="btn btn-outline" href="/app/onboarding">Edit child profile</Link>
      </div>
      {!ready ? <div className="state">Loading your week…</div> : <>
        <div className="stats">
          <div className="stat"><strong>{counts.completed} of {counts.total}</strong><span className="muted">Tasks completed</span></div>
          <div className="stat"><strong>{progressPercent(tasks)}%</strong><span className="muted">Weekly progress</span></div>
          <div className="stat"><strong>{counts.points} pts</strong><span className="muted">Earned this week</span></div>
        </div>
        <div className="dashboard-grid">
          <section className="app-card">
            <h2>This week</h2>
            <p className="muted">Sep 21–27 · Current week</p>
            {tasks.slice(0, 7).map((task) => (
              <div className="task-row" key={task.id}>
                <span className={`check ${task.status === 'completed' ? 'done' : ''}`} aria-hidden="true">{task.status === 'completed' ? '✓' : ''}</span>
                <div className="task-meta">
                  <strong>{task.title}</strong>
                  <small>{task.subject} · {task.type === 'class' ? 'Class' : 'Homework'} · {task.taskDate}</small>
                </div>
                <span className={`status ${task.status}`}>{task.status === 'pending' ? 'Not completed' : task.status === 'overdue' ? 'Needs attention' : 'Completed'}</span>
              </div>
            ))}
          </section>
          <aside className="app-card">
            <h2>Quick actions</h2>
            <div className="stack-actions">
              <Link className="btn btn-primary" href="/app/tasks/new">Add a task</Link>
              <Link className="btn btn-outline" href="/app/tasks">Review all tasks</Link>
              <Link className="btn btn-outline" href="/app/progress">See weekly progress</Link>
              <Link className="btn btn-outline" href="/app/points">Check points</Link>
            </div>
          </aside>
        </div>
      </>}
    </ParentShell>
  );
}
