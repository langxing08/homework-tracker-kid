import { describe, expect, it } from 'vitest';
import { addTask, deleteTask, loadTasks, saveTasks, updateTask } from './tasks-repository';
import type { Task } from './tasks';

const seed: Task[] = [{ id: 'one', type: 'homework', subject: 'Math', title: 'Worksheet', taskDate: '2026-09-24', status: 'pending', points: 2 }];

describe('tasks repository', () => {
  it('returns the initial dataset when storage is empty or invalid', () => {
    const storage = new Map<string, string>();
    expect(loadTasks(storage, seed)).toEqual(seed);
    storage.set('tasks', '{bad json');
    expect(loadTasks(storage, seed)).toEqual(seed);
  });

  it('saves and reads a task collection', () => {
    const storage = new Map<string, string>();
    saveTasks(storage, seed);
    expect(loadTasks(storage, [])).toEqual(seed);
  });

  it('adds, updates, and deletes without mutating the input', () => {
    const added = addTask(seed, { id: 'two', type: 'practice', subject: 'English', title: 'Words', taskDate: '2026-09-25', status: 'pending', points: 1 });
    expect(added).toHaveLength(2);
    expect(updateTask(added, 'two', { title: 'Vocabulary' })[1].title).toBe('Vocabulary');
    expect(deleteTask(added, 'one').map(task => task.id)).toEqual(['two']);
    expect(seed).toHaveLength(1);
  });
});
