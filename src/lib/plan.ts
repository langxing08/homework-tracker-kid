export type Plan = 'free' | 'basic' | 'plus';

const PLAN_STORAGE_KEY = 'homework-tracker:plan:v1';
export const DAILY_TASK_LIMITS: Record<Plan, number> = { free: 10, basic: 10, plus: 30 };

/** How far back history is viewable per plan (in weeks, including current). */
export function historyWeeks(plan: Plan): number {
  if (plan === 'free') return 1;
  if (plan === 'basic') return 4;
  return 52; // plus: whole subscription; demo clamps to a year
}

export function loadPlan(): Plan {
  try {
    const raw = window.localStorage.getItem(PLAN_STORAGE_KEY);
    if (raw === 'free' || raw === 'basic' || raw === 'plus') return raw;
  } catch { /* ignore */ }
  return 'plus';
}

export function savePlan(plan: Plan) {
  try { window.localStorage.setItem(PLAN_STORAGE_KEY, plan); } catch { /* ignore */ }
}
