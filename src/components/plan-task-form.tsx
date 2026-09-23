'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PRIORITY_POINTS, type Task, type TaskPriority, type TaskType } from '@/lib/tasks';
import { DAILY_TASK_LIMITS, loadPlan } from '@/lib/progress';

const SUBJECTS = ['Math', 'Reading', 'Science', 'English', 'History', 'Art', 'Music', 'PE', 'Other'];
const PRIORITIES: TaskPriority[] = ['normal', 'medium', 'high'];

export function TaskForm({
  task,
  defaultDate,
  dayCount,
  onCancel,
  onSave,
}: {
  task?: Task;
  defaultDate: string;
  dayCount: number;
  onCancel: () => void;
  onSave: (payload: Omit<Task, 'id' | 'status'>) => void;
}) {
  const [type, setType] = useState<TaskType>(task?.type === 'class' ? 'class' : 'homework');
  const [subject, setSubject] = useState(task?.subject ?? 'Math');
  const [title, setTitle] = useState(task?.title ?? '');
  const [date, setDate] = useState(task ? task.taskDate.slice(0, 10) : defaultDate);
  const [dateText, setDateText] = useState(isoToSlash(date));
  const [time, setTime] = useState(task?.taskTime ?? '22:00');
  const [timeText, setTimeText] = useState(task?.taskTime ?? '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium');
  const [note, setNote] = useState(task?.description ?? '');
  const [error, setError] = useState<string | React.ReactNode>('');
  const [dailyLimit, setDailyLimit] = useState(30);

  useEffect(() => { setDailyLimit(DAILY_TASK_LIMITS[loadPlan()]); }, []);

  useEffect(() => {
    // class requires a time; homework prefills 22:00 shown explicitly
    if (type === 'class' && !time) setTime('22:00');
  }, [type, time]);

  const points = PRIORITY_POINTS[priority];

  function isoToSlash(iso: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    const [y, m, d] = iso.split('-');
    return `${y}/${Number(m)}/${Number(d)}`;
  }

  function parseTime(text: string) {
    const m = text.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const h = Number(m[1]); const min = Number(m[2]);
    if (h > 23 || min > 59) return null;
    return `${String(h).padStart(2, '0')}:${m[2]}`;
  }

  function slashToIso(text: string) {
    const m = text.trim().match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
    if (!m) return null;
    const [, y, mo, d] = m;
    const iso = `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
    const dt = new Date(`${iso}T00:00:00Z`);
    return Number.isNaN(dt.getTime()) ? null : dt.toISOString().slice(0, 10);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) { setError('Title is required.'); return; }
    if (!subject.trim()) { setError('Subject is required.'); return; }
    const iso = slashToIso(dateText);
    if (!iso) { setError('Enter the date as 2026/9/20.'); return; }
    const editingOtherDay = task ? task.taskDate.slice(0, 10) !== iso : false;
    if (!task || editingOtherDay) {
      if (dayCount >= dailyLimit) {
        setError(<>Daily limit reached: {dailyLimit} tasks per child per day on your plan. <Link href="/#pricing">Upgrade →</Link></>);
        return;
      }
    }
    let validTime: string | undefined;
    if (type === 'class' || timeText.trim()) {
      const parsed = parseTime(timeText);
      if (!parsed) { setError('Enter the time as 9:30 or 22:00.'); return; }
      validTime = parsed;
    }
    setError('');
    const payload = {
      type,
      subject: subject.trim(),
      title: title.trim(),
      taskDate: iso,
      taskTime: validTime,
      priority,
      points,
      description: note.trim() || undefined,
    };
    onSave(payload as Omit<Task, 'id' | 'status'>);
  }

  return (
    <form className="plan-form" onSubmit={submit} aria-label={task ? 'Edit task' : 'Add task'}>
      <div className="plan-form-row">
        <label className="field"><span className="field-label">Type</span>
          <select value={type} onChange={(e) => setType(e.target.value as TaskType)}>
            <option value="homework">Homework</option>
            <option value="class">Class</option>
          </select>
        </label>
        <label className="field"><span className="field-label">Subject</span>
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="field"><span className="field-label">Date <small className="muted">{dayCount}/{dailyLimit} today</small></span>
          <input
            type="text"
            inputMode="numeric"
            placeholder="2026/9/20"
            value={dateText}
            onChange={(e) => { setDateText(e.target.value); const iso = slashToIso(e.target.value); if (iso) setDate(iso); }}
          />
        </label>
        <label className="field"><span className="field-label">Time{type === 'class' ? '' : ' (optional)'}</span>
          <input
            type="text"
            inputMode="numeric"
            placeholder="22:00"
            value={timeText}
            onChange={(e) => { setTimeText(e.target.value); const parsed = parseTime(e.target.value); if (parsed) setTime(parsed); }}
          />
        </label>
        <label className="field"><span className="field-label">Priority</span>
          <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </select>
        </label>
      </div>
      <label className="field"><span className="field-label">Title</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Science: Ecosystem notes" maxLength={80} />
      </label>
      <label className="field"><span className="field-label">Note (optional)</span>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Pages, instructions, materials…" maxLength={200} />
      </label>
      {error && <p className="plan-form-error" role="alert">{error}</p>}
      <div className="plan-form-actions">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save</button>
      </div>
    </form>
  );
}
