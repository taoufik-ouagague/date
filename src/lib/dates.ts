// Shared date helpers for the date-planner flow.
// The chosen date is stored in `when_pref` as an ISO date string (YYYY-MM-DD).

const DATE_HOUR = 17; // a golden late-afternoon moment

export function getUpcomingSunday(): Date {
  const now = new Date();
  const result = new Date(now);
  const daysUntilSunday = (7 - now.getDay()) % 7; // today if it's already Sunday
  result.setDate(now.getDate() + daysUntilSunday);
  result.setHours(DATE_HOUR, 0, 0, 0);
  return result;
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function dateFromISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date();
  dt.setFullYear(y, (m || 1) - 1, d || 1);
  dt.setHours(DATE_HOUR, 0, 0, 0);
  return dt;
}

export function isISODate(v: string | null | undefined): v is string {
  return !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

export function formatFriendlyDate(iso: string): string {
  return dateFromISO(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
