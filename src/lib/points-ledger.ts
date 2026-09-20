import type { Task } from './tasks';

export type LedgerKind = 'task' | 'star' | 'streak' | 'redeem';

export type LedgerEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  kind: LedgerKind;
  points: number; // positive earn, negative redeem
  note: string;
};

export const LEDGER_STORAGE_KEY = 'homework-tracker:ledger:v1';

const KIND_LABEL: Record<LedgerKind, string> = {
  task: 'Task completed',
  star: 'Star from parent',
  streak: 'Streak bonus',
  redeem: 'Redeemed by parent',
};

export function ledgerKindLabel(kind: LedgerKind) {
  return KIND_LABEL[kind];
}

/** Derive earn-side ledger entries from tasks (+1/+2/+3/+7 per PRD rules). */
export function taskLedger(tasks: Task[]): LedgerEntry[] {
  const entries = tasks
    .filter((t) => t.status === 'completed')
    .map((t) => ({
      id: `task-${t.id}`,
      date: t.taskDate,
      kind: 'task' as const,
      points: t.points,
      note: `${t.subject}: ${t.title}`,
    }));
  return entries.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function loadLedger(storage: Storage | Pick<Storage, 'getItem'>): LedgerEntry[] {
  try {
    const raw = storage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LedgerEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLedger(storage: Storage | Pick<Storage, 'setItem'>, entries: LedgerEntry[]) {
  try {
    storage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // storage unavailable (private mode): redemption stays in-memory for the session
  }
}

export function redeemBalance(earned: number, redeemed: number) {
  return Math.max(0, earned - redeemed);
}
