/** Local calendar day as YYYY-MM-DD. The study day starts at 04:00 so late-night sessions count for the same day. */
export function dayKey(d: Date = new Date()): string {
  const x = new Date(d.getTime() - 4 * 3600 * 1000);
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const day = String(x.getDate()).padStart(2, '0');
  return `${x.getFullYear()}-${m}-${day}`;
}
export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n, 12);
  return dayKey(new Date(dt.getTime() + 4 * 3600 * 1000));
}
/** End of the current study day (next 04:00). Cards due before this count as due today. */
export function endOfStudyDay(now: Date = new Date()): Date {
  const x = new Date(now);
  if (x.getHours() >= 4) x.setDate(x.getDate() + 1);
  x.setHours(4, 0, 0, 0);
  return x;
}
