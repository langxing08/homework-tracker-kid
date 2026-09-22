/** Small shared date helpers (avoids circular import tasks.ts -> copy-week.ts -> tasks.ts). */

export function workspaceToday(timezone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Monday of the week containing iso. */
export function weekStartOfLike(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const dow = d.getUTCDay(); // 0 Sun..6 Sat
  const delta = dow === 0 ? -6 : 1 - dow;
  return addDaysIso(iso, delta);
}
