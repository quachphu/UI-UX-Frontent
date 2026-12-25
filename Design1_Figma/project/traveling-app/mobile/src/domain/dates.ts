import type { ISODate } from './types';

const DAY = 86_400_000;
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

/** Trip dates have no time zone: April 3 is April 3 for everyone. So all of this counts in UTC. */
const utc = (d: ISODate) => Date.parse(`${d}T00:00:00Z`);
export const addDays = (d: ISODate, n: number): ISODate => new Date(utc(d) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a: ISODate, b: ISODate) => Math.round((utc(b) - utc(a)) / DAY);
export const weekday = (d: ISODate) => new Date(utc(d)).getUTCDay();
export const dayOfMonth = (d: ISODate) => Number(d.slice(8));
export const shortMonth = (d: ISODate) => months[Number(d.slice(5, 7)) - 1]!.slice(0, 3);
export const tripDays = (start: ISODate, end: ISODate): ISODate[] => Array.from({ length: daysBetween(start, end) + 1 }, (_, i) => addDays(start, i));

/** The date and time on this phone. */
export function localDate(now: Date): ISODate {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
export const localTime = (now: Date) => `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

/** "Sat, Apr 3" */
export const formatDate = (d: ISODate) => `${weekdays[weekday(d)]}, ${shortMonth(d)} ${dayOfMonth(d)}`;
/** "Sat, Apr 3 to Wed, Apr 7, 2027" */
export const formatRange = (a: ISODate, b: ISODate) => (a === b ? `${formatDate(a)}, ${a.slice(0, 4)}` : `${formatDate(a)} to ${formatDate(b)}, ${b.slice(0, 4)}`);
/** "Apr 3 to 7, 2027" */
export const formatShortRange = (a: ISODate, b: ISODate) => {
  const end = a.slice(0, 7) === b.slice(0, 7) ? dayOfMonth(b) : `${shortMonth(b)} ${dayOfMonth(b)}`;
  return `${shortMonth(a)} ${dayOfMonth(a)}${a === b ? '' : ` to ${end}`}, ${b.slice(0, 4)}`;
};
export const formatStampDate = (d: ISODate) => d.replaceAll('-', '.');
export const countdown = (n: number) => (n > 1 ? `${n} days to go` : n === 1 ? 'Tomorrow' : n === 0 ? 'Today' : 'Finished');

/** Weeks of a month, Monday first. Empty places are null. */
export function monthGrid(year: number, month: number): (ISODate | null)[][] {
  const first = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (ISODate | null)[] = [...Array<null>((weekday(first) + 6) % 7).fill(null), ...Array.from({ length: count }, (_, i) => addDays(first, i))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/** Short time for lists: "9:12", "Mon" or "Dec 14". */
export function formatWhen(at: string, now: Date): string {
  const d = new Date(at);
  const age = daysBetween(localDate(d), localDate(now));
  if (age <= 0) return localTime(d);
  if (age < 7) return weekdays[d.getDay()]!;
  return `${months[d.getMonth()]!.slice(0, 3)} ${d.getDate()}`;
}
