/**
 * Site business timezone — must match the server (America/Los_Angeles is
 * hardcoded server-side in listTasks/points). All "today"/"this week"
 * calculations on the client use PT so parent & child pages agree with the
 * backend's day boundary even when the browser is in another timezone.
 */

const PT = 'America/Los_Angeles';

/** Current date (YYYY-MM-DD) in Pacific Time. */
export function ptToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: PT, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}

/** PT day-of-week (1 Mon..7 Sun) for a YYYY-MM-DD date string. */
export function ptDayOfWeek(iso: string): number {
  // 10:00 PT noon-ish reference avoids DST boundary flips; date itself is already PT-based
  const d = new Date(`${iso}T12:00:00-07:00`);
  const dow = d.getUTCDay(); // 0 Sun..6 Sat
  return dow === 0 ? 7 : dow;
}
