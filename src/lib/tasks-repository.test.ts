import { describe, expect, it } from 'vitest';
import { addTask, deleteTask, loadTasks, saveTasks, updateTask, scopedTasksKey } from './tasks-repository';
import type { Task } from './tasks';

const seed: Task[] = [{ id: 'one', type: 'homework', subject: 'Math', title: 'Worksheet', taskDate: '2026-09-24', status: 'pending', points: 2 }];

describe('tasks repository (per-child storage)', () => {
  it('returns an empty list for a child with no stored tasks', () => {
    const storage = new Map<string, string>();
    expect(loadTasks(storage, 'c1')).toEqual([]);
  });

  it('invalid JSON falls back to empty', () => {
    const storage = new Map<string, string>();
    storage.set(scopedTasksKey('c1'), '{bad json');
    expect(loadTasks(storage, 'c1')).toEqual([]);
  });

  it('roundtrips through save/load and keys are scoped per child', () => {
    const storage = new Map<string, string>();
    saveTasks(storage, 'c1', seed);
    saveTasks(storage, 'c2', []);
    expect(loadTasks(storage, 'c1')).toEqual(seed);
    expect(loadTasks(storage, 'c2')).toEqual([]);
  });

  it('add / update / delete are immutable', () => {
    const withNew = addTask(seed, { ...seed[0], id: 'two' });
    expect(withNew).toHaveLength(2);
    const updated = updateTask(withNew, 'two', { title: 'Changed' });
    expect(updated.find((t) => t.id === 'two')?.title).toBe('Changed');
    expect(deleteTask(updated, 'two')).toHaveLength(1);
    expect(seed).toHaveLength(1);
  });
});
