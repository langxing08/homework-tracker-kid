'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ParentShell, PageTitle } from '@/components/parent-shell';
import { useTasks } from '@/lib/use-tasks';

export default function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState('');
  const { tasks, ready, updateTask, removeTask } = useTasks();
  const [removed, setRemoved] = useState(false);
  useEffect(() => { params.then((value) => setId(value.id)); }, [params]);
  const task = tasks.find((item) => item.id === id);

  if (removed) return (
    <ParentShell action={<Link className="btn btn-outline" href="/app/tasks">Back to tasks</Link>}>
      <PageTitle kicker="Task details">Task deleted</PageTitle>
      <p className="muted">This task was removed from the browser store.</p>
      <Link className="btn btn-primary" href="/app/tasks">Back to tasks</Link>
    </ParentShell>
  );
  if (!ready) return (
    <ParentShell action={<Link className="btn btn-outline" href="/app/tasks">Back to tasks</Link>}>
      <div className="state">Loading task…</div>
    </ParentShell>
  );
  if (!task) return (
    <ParentShell action={<Link className="btn btn-outline" href="/app/tasks">Back to tasks</Link>}>
      <PageTitle kicker="Task details">Task not found</PageTitle>
      <Link className="btn btn-primary" href="/app/tasks">Back to tasks</Link>
    </ParentShell>
  );

  const readOnly = task.status === 'completed';
  return (
    <ParentShell action={<Link className="btn btn-outline" href="/app/tasks">Back to tasks</Link>}>
      <div className="narrow-center">
        <div className="dashboard-head">
          <div>
            <p className="kicker">Task details</p>
            <h1 className="page-title">{task.title}</h1>
          </div>
        </div>
        <p className="muted">{task.subject} · {task.type} · {task.taskDate}</p>
        <div className="state" id="task-status" role="status">
          Status: {task.status === 'completed' ? <><strong>Completed</strong> — completed tasks are read-only.</> : task.status === 'overdue' ? <><strong>Needs attention</strong> — the due date has passed.</> : 'Not completed'}
        </div>
        <div className="app-form">
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" defaultValue={task.title} disabled={readOnly} onBlur={(e) => !readOnly && updateTask(task.id, { title: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="date">Date</label>
            <input id="date" type="date" defaultValue={task.taskDate} disabled={readOnly} onChange={(e) => updateTask(task.id, { taskDate: e.target.value })} aria-describedby="task-status" />
          </div>
        </div>
        <div className="action-row">
          <Link className="btn btn-outline" href="/app/tasks">Done</Link>
          {!readOnly && <button className="btn btn-outline" type="button" onClick={() => { removeTask(task.id); setRemoved(true); }}>Delete task</button>}
        </div>
      </div>
    </ParentShell>
  );
}
