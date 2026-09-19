import { describe, expect, it } from 'vitest';
import { completeTask, groupChildTasks, progressPercent, taskCounts, type Task } from './tasks';
const tasks: Task[] = [
  { id:'old', type:'homework', subject:'Math', title:'Old', taskDate:'2026-09-23', status:'pending', points:2 },
  { id:'today', type:'homework', subject:'Science', title:'Today', taskDate:'2026-09-24', status:'pending', points:3 },
  { id:'done', type:'homework', subject:'Reading', title:'Done', taskDate:'2026-09-24', status:'completed', points:1 },
  { id:'future', type:'class', subject:'Music', title:'Future', taskDate:'2026-09-25', status:'pending', points:1 },
];
describe('child task business rules', () => {
  it('groups needs attention before today and keeps groups exclusive', () => { const groups=groupChildTasks(tasks,'2026-09-24','2026-09-21','2026-09-27'); expect(groups.needsAttention.map(t=>t.id)).toEqual(['old']); expect(groups.today.map(t=>t.id)).toEqual(['today','done']); expect(groups.today.some(t=>groups.needsAttention.some(n=>n.id===t.id))).toBe(false); });
  it('keeps the full Monday-to-Sunday week ordered by date', () => { const groups=groupChildTasks(tasks,'2026-09-24','2026-09-21','2026-09-27'); expect(groups.thisWeek.map(t=>t.id)).toEqual(['old','today','done','future']); });
  it('completes idempotently and awards points once', () => { const first=completeTask(tasks,'today'); expect(first.awardedPoints).toBe(3); const second=completeTask(first.tasks,'today'); expect(second.awardedPoints).toBe(0); expect(taskCounts(second.tasks).points).toBe(4); });
});
