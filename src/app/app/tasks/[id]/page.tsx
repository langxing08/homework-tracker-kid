'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTasks } from '@/lib/use-tasks';

export default function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState('');
  const { tasks, ready, updateTask, removeTask } = useTasks();
  const [removed, setRemoved] = useState(false);
  useEffect(() => { params.then((value) => setId(value.id)); }, [params]);
  const task = tasks.find((item) => item.id === id);
  if (removed) return <main className="legal"><article><h1>Task deleted</h1><p className="muted">This task was removed from the browser store.</p><Link className="btn btn-primary" href="/app/tasks">Back to tasks</Link></article></main>;
  if (!ready) return <main className="legal"><article><p className="state">Loading task…</p></article></main>;
  if (!task) return <main className="legal"><article><h1>Task not found</h1><Link className="btn btn-primary" href="/app/tasks">Back to tasks</Link></article></main>;
  const readOnly = task.status === 'completed';
  return <div className="app-shell"><header className="app-nav"><div className="container app-nav-inner"><Link className="brand" href="/app">Homework Tracker</Link><Link href="/app/tasks">Back to tasks</Link></div></header><main className="app-main"><div className="container"><div className="app-card" style={{maxWidth:700,margin:'auto'}}><p className="kicker">Task details</p><h1 className="serif" style={{fontSize:48}}>{task.title}</h1><p className="muted">{task.subject} · {task.type} · {task.taskDate}</p><div className="state" id="task-status" role="status">Status: {task.status === 'completed' ? <><strong>Completed</strong> — completed tasks are read-only.</> : task.status === 'overdue' ? <><strong>Needs attention</strong> — the due date has passed.</> : 'Not completed'}</div><div className="app-form"><div className="field"><label htmlFor="title">Title</label><input id="title" defaultValue={task.title} disabled={readOnly} onBlur={(e)=>!readOnly&&updateTask(task.id,{title:e.target.value})} /></div><div className="field"><label htmlFor="date">Date</label><input id="date" type="date" defaultValue={task.taskDate} disabled={readOnly} onChange={(e)=>updateTask(task.id,{taskDate:e.target.value})} aria-describedby="task-status" /></div></div><div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:20}}><Link className="btn btn-outline" href="/app/tasks">Done</Link>{!readOnly && <button className="btn btn-outline" type="button" onClick={()=>{removeTask(task.id);setRemoved(true);}}>Delete task</button>}</div></div></div></main></div>;
}
