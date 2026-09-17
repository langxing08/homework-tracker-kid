'use client';

import Link from 'next/link';
import { useTasks } from '@/lib/use-tasks';

export default function Tasks() {
  const { tasks, ready, removeTask } = useTasks();
  return <div className="app-shell"><header className="app-nav"><div className="container app-nav-inner"><Link className="brand" href="/app">Homework Tracker</Link><nav className="app-nav-links"><Link href="/app">Dashboard</Link><Link href="/app/tasks">Tasks</Link></nav><Link className="btn btn-primary" href="/app/tasks/new">Add task</Link></div></header><main className="app-main"><div className="container"><div className="dashboard-head"><div><p className="kicker">Weekly planner</p><h1>Tasks</h1><p className="muted">Sep 21–27 · Add schoolwork and parent-assigned learning tasks.</p></div></div><section className="app-card">{!ready ? <div className="state">Loading tasks…</div> : tasks.length === 0 ? <div className="state"><h2>No tasks yet</h2><p>Create the first task for My Child.</p><Link className="btn btn-primary" href="/app/tasks/new">Add task</Link></div> : tasks.map(task=><div className="task-row" key={task.id}><span className={`check ${task.status==='completed'?'done':''}`} aria-hidden="true">{task.status==='completed'?'✓':''}</span><div className="task-meta"><strong>{task.title}</strong><small>{task.subject} · {task.taskDate} · {task.points} pts</small></div><span className={`status ${task.status}`}>{task.status === 'pending' ? 'Not completed' : task.status === 'overdue' ? 'Needs attention' : 'Completed'}</span><Link className="status" href={`/app/tasks/${task.id}`}>View / edit</Link>{task.status !== 'completed' && <button className="icon-button" type="button" aria-label={`Delete ${task.title}`} onClick={()=>removeTask(task.id)}>Delete</button>}</div>)}</section></div></main></div>;
}
