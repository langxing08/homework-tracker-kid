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
  it('orders today with pending first then completed, each in creation order', () => {
    const mixed: Task[] = [
      { id:'done-a', type:'homework', subject:'Math', title:'Done A', taskDate:'2026-09-24', status:'completed', points:1 },
      { id:'open-a', type:'homework', subject:'Math', title:'Open A', taskDate:'2026-09-24', status:'pending', points:1 },
      { id:'done-b', type:'homework', subject:'Math', title:'Done B', taskDate:'2026-09-24', status:'completed', points:1 },
      { id:'open-b', type:'homework', subject:'Math', title:'Open B', taskDate:'2026-09-24', status:'pending', points:1 },
    ];
    const groups = groupChildTasks(mixed,'2026-09-24','2026-09-21','2026-09-27');
    expect(groups.today.map(t=>t.id)).toEqual(['open-a','open-b','done-a','done-b']);
  });
  it('orders each day in the week by creation order inside the date', () => {
    const sameDay: Task[] = [
      { id:'third', type:'homework', subject:'Math', title:'Third', taskDate:'2026-09-24', status:'pending', points:1 },
      { id:'first', type:'homework', subject:'Math', title:'First', taskDate:'2026-09-22', status:'pending', points:1 },
      { id:'second', type:'homework', subject:'Math', title:'Second', taskDate:'2026-09-22', status:'pending', points:1 },
    ];
    const groups = groupChildTasks(sameDay,'2026-09-24','2026-09-21','2026-09-27');
    expect(groups.thisWeek.map(t=>t.id)).toEqual(['first','second','third']);
  });
  it('completes idempotently and awards points once', () => { const first=completeTask(tasks,'today'); expect(first.awardedPoints).toBe(3); const second=completeTask(first.tasks,'today'); expect(second.awardedPoints).toBe(0); expect(taskCounts(second.tasks).points).toBe(4); });
});
