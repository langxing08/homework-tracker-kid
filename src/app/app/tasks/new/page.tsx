'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ParentShell, PageTitle } from '@/components/parent-shell';
import { useTasks } from '@/lib/use-tasks';
import type { TaskType } from '@/lib/tasks';

export default function NewTask() {
  const { addTask } = useTasks();
  const [saved, setSaved] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [type, setType] = useState<TaskType>('homework');
  const [date, setDate] = useState('');
  const [points, setPoints] = useState('1');
  const [error, setError] = useState('');

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !subject.trim() || !date) { setError('Add a title, subject, and date before saving.'); return; }
    addTask({ title: title.trim(), subject: subject.trim(), type, taskDate: date, points: Math.max(1, Number(points) || 1) });
    setSaved(true); setError('');
  }

  return (
    <ParentShell action={<Link className="btn btn-outline" href="/app/tasks">Back to tasks</Link>}>
      <div className="narrow-center">
        <PageTitle kicker="Weekly planner">Create a task</PageTitle>
        {saved ? (
          <div className="state" role="status">Task saved to this browser. <Link href="/app/tasks">View tasks</Link>.</div>
        ) : (
          <form className="app-form" onSubmit={submit}>
            <div className="field">
              <label htmlFor="title">Title</label>
              <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Finish math worksheet" />
            </div>
            <div className="field">
              <label htmlFor="subject">Subject</label>
              <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Math, Reading, Science..." />
            </div>
            <div className="field">
              <label htmlFor="type">Type</label>
              <select id="type" value={type} onChange={(e) => setType(e.target.value as TaskType)}>
                <option value="homework">Homework</option>
                <option value="class">Class</option>
                <option value="practice">Parent practice</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="date">Date</label>
              <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="points">Points</label>
              <input id="points" type="number" min="1" max="100" value={points} onChange={(e) => setPoints(e.target.value)} />
            </div>
            {error && <div className="child-error" role="alert">{error}</div>}
            <button className="btn btn-primary" type="submit">Save task</button>
          </form>
        )}
        <p className="muted note-small">This phase persists mock tasks in localStorage. Server persistence will replace it later.</p>
      </div>
    </ParentShell>
  );
}
