'use client';

import { useEffect, useRef, useState } from 'react';

const QUEUE_KEY = 'homework-tracker:reminder-queue:v1'; // value: { [childId]: ChildReminder[] }
const SEEN_KEY = 'homework-tracker:reminder-seen:v1'; // value: { [childId]: string[] }

export type ChildReminder = { at: string; pendingTask: string };

/**
 * Demo reminder popup for the child side. In this demo phase the parent page
 * writes reminders to a shared localStorage queue (same browser); the child
 * page pops the newest unseen reminder and shows a gentle popup.
 * Real push notifications arrive with the backend phase.
 */
export function ChildReminderPopup({ childId }: { childId?: string }) {
  const [reminder, setReminder] = useState<ChildReminder | null>(null);
  const seenRef = useRef(false);

  useEffect(() => {
    if (!childId) return;
    const id = childId;
    function pop() {
      try {
        const rawQueue = window.localStorage.getItem(QUEUE_KEY);
        const rawSeen = window.localStorage.getItem(SEEN_KEY);
        const allQueue = rawQueue ? JSON.parse(rawQueue) as Record<string, ChildReminder[]> : {};
        const allSeen = rawSeen ? JSON.parse(rawSeen) as Record<string, string[]> : {};
        const queue = id ? allQueue[id] ?? [] : [];
        const seen = id ? allSeen[id] ?? [] : [];
        const fresh = queue.filter((r) => !seen.includes(r.at));
        if (fresh.length === 0) return;
        const latest = fresh[fresh.length - 1];
        setReminder(latest);
        if (id) allSeen[id] = [...seen, ...fresh.map((r) => r.at)].slice(-50);
        window.localStorage.setItem(SEEN_KEY, JSON.stringify(allSeen));
        // prune queue to keep storage small
        const kept = queue.slice(-20);
        if (kept.length !== queue.length) {
          if (id) allQueue[id] = kept;
          window.localStorage.setItem(QUEUE_KEY, JSON.stringify(allQueue));
        }
      } catch { /* ignore */ }
    }
    pop();
    const onStorage = (e: StorageEvent) => { if (e.key === QUEUE_KEY) pop(); };
    const onFocus = () => pop();
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    const poll = window.setInterval(pop, 15_000);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      window.clearInterval(poll);
    };
  }, [childId]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setReminder(null); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!reminder || seenRef.current) return null;

  function dismiss() { seenRef.current = true; setReminder(null); setTimeout(() => { seenRef.current = false; }, 300); }

  return (
    <div className="child-reminder" role="alertdialog" aria-label="Reminder from parent">
      <div className="child-reminder-card">
        <div className="child-reminder-icon" aria-hidden="true">🔔</div>
        <h2>Reminder from parent</h2>
        <p>Time to finish <b>{reminder.pendingTask}</b>!</p>
        <div className="child-reminder-actions">
          <button type="button" className="child-reminder-ok" onClick={dismiss}>Got it</button>
        </div>
      </div>
    </div>
  );
}
