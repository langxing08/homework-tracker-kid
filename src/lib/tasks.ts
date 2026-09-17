export type TaskType = 'homework' | 'class' | 'practice';
export type TaskStatus = 'pending' | 'completed' | 'overdue';

export type Task = {
  id: string;
  type: TaskType;
  subject: string;
  title: string;
  taskDate: string;
  taskTime?: string;
  endTime?: string;
  status: TaskStatus;
  points: number;
  scheduled?: boolean;
};

const dateOnly = (value: string) => value.slice(0, 10);

export function groupChildTasks(tasks: Task[], today: string, weekStart: string, weekEnd: string) {
  const currentWeek = tasks.filter((task) => {
    const date = dateOnly(task.taskDate);
    return date >= weekStart && date <= weekEnd;
  });
  const needsAttention = currentWeek.filter((task) => task.status !== 'completed' && dateOnly(task.taskDate) < today);
  const attentionIds = new Set(needsAttention.map((task) => task.id));
  const todayTasks = currentWeek.filter((task) => dateOnly(task.taskDate) === today && !attentionIds.has(task.id));
  const thisWeek = currentWeek.filter((task) => !attentionIds.has(task.id) && !todayTasks.some((item) => item.id === task.id));
  return { needsAttention, today: todayTasks, thisWeek };
}

export function taskCounts(tasks: Task[]) {
  return {
    total: tasks.length,
    completed: tasks.filter((task) => task.status === 'completed').length,
    pending: tasks.filter((task) => task.status === 'pending').length,
    overdue: tasks.filter((task) => task.status === 'overdue').length,
    points: tasks.filter((task) => task.status === 'completed').reduce((sum, task) => sum + task.points, 0),
  };
}

export function progressPercent(tasks: Task[]) {
  if (!tasks.length) return 0;
  return Math.round((taskCounts(tasks).completed / tasks.length) * 100);
}

export function completeTask(tasks: Task[], id: string): { tasks: Task[]; awardedPoints: number } {
  const task = tasks.find((item) => item.id === id);
  if (!task || task.status === 'completed') return { tasks, awardedPoints: 0 };
  return {
    tasks: tasks.map((item) => item.id === id ? { ...item, status: 'completed' } : item),
    awardedPoints: task.points,
  };
}
