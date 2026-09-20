export type TaskType = 'homework' | 'class' | 'practice';
export type TaskPriority = 'normal' | 'medium' | 'high';
export const PRIORITY_POINTS: Record<TaskPriority, number> = { normal: 1, medium: 2, high: 3 };
export type TaskStatus = 'pending' | 'completed' | 'overdue';

export type Task = {
  id: string;
  type: TaskType;
  subject: string;
  title: string;
  description?: string;
  taskDate: string;
  taskTime?: string;
  endTime?: string;
  status: TaskStatus;
  priority?: TaskPriority;
  points: number;
  scheduled?: boolean;
};

const dateOnly = (value: string) => value.slice(0, 10);

// Creation order is the order parents added tasks, which is the order of the task array.
const creationIndexOf = (tasks: Task[]) => new Map(tasks.map((task, index) => [task.id, index]));

export function groupChildTasks(tasks: Task[], today: string, weekStart: string, weekEnd: string) {
  const order = creationIndexOf(tasks);
  const byCreationOrder = (a: Task, b: Task) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0);
  const currentWeek = tasks.filter((task) => {
    const date = dateOnly(task.taskDate);
    return date >= weekStart && date <= weekEnd;
  });
  const needsAttention = tasks.filter((task) => task.status !== 'completed' && dateOnly(task.taskDate) < today).sort(byCreationOrder);
  const attentionIds = new Set(needsAttention.map((task) => task.id));
  const todayTasks = currentWeek
    .filter((task) => dateOnly(task.taskDate) === today)
    .sort((a, b) => {
      const aDone = a.status === 'completed' ? 1 : 0;
      const bDone = b.status === 'completed' ? 1 : 0;
      return aDone - bDone || byCreationOrder(a, b);
    });
  const thisWeek = [...currentWeek].sort((a, b) => dateOnly(a.taskDate).localeCompare(dateOnly(b.taskDate)) || byCreationOrder(a, b));
  return { needsAttention, today: todayTasks, thisWeek, attentionIds };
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
