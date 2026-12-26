import { countdown, daysBetween, formatRange, formatShortRange, monthGrid, tripDays, formatDate } from '../dates';
import { bestRoute, checkFit, inOrder, leaveBy, nowAndNext, placeByTime, reorder, runLate } from '../schedule';
import type { Place, Stop } from '../types';

const s = (id: string, position: number, startsAt: string, minutes: number, x: number, y: number, more: Partial<Stop> = {}): Stop => ({
  id,
  dayId: 'd',
  position,
  title: id,
  startsAt,
  minutes,
  detail: '',
  booked: false,
  at: { x, y },
  ...more,
});
const day2 = [
  s('kiyomizu', 1, '08:00', 90, 300, 370),
  s('sannenzaka', 2, '09:40', 40, 270, 290, { leg: { mode: 'walk', minutes: 8 } }),
  s('soba', 3, '11:30', 60, 206, 262, { leg: { mode: 'walk', minutes: 12 } }),
  s('kenninji', 4, '13:30', 60, 178, 214, { leg: { mode: 'walk', minutes: 15 } }),
  s('dinner', 5, '18:00', 120, 60, 116, { leg: { mode: 'bus', minutes: 12 }, booked: true }),
];
const place = (more: Partial<Place>): Place => ({ id: 'p', name: 'Place', ja: '', tagline: '', icon: 'house', facts: [], why: '', kind: 'sight', ...more });

test('the same order changes nothing', () =>
  expect(
    reorder(
      day2,
      day2.map((x) => x.id),
    ),
  ).toEqual(day2));

test('a new order gets new times, and the booked dinner stays', () => {
  const next = reorder(day2, ['kiyomizu', 'soba', 'sannenzaka', 'kenninji', 'dinner']);
  expect(next.map((x) => x.position)).toEqual([1, 2, 3, 4, 5]);
  expect(next.at(-1)!.startsAt).toBe('18:00');
  for (let i = 1; i < next.length; i++) expect(next[i]!.startsAt > next[i - 1]!.startsAt).toBe(true);
});

test('checks before a stop is moved', () => {
  const kenninji = day2[3]!;
  const p = place({ opens: '10:00', closes: '17:00', closedDays: [3] });
  expect(checkFit({ ...kenninji, startsAt: '13:45' }, day2, p, 0)).toEqual({ ok: true });
  expect(checkFit({ ...kenninji, startsAt: '16:30' }, day2, p, 0)).toMatchObject({ ok: false, reason: 'closed' });
  expect(checkFit({ ...kenninji, startsAt: '09:00' }, day2, p, 0)).toMatchObject({ reason: 'closed' });
  expect(checkFit(kenninji, day2, p, 3)).toMatchObject({ reason: 'closed' });
  expect(checkFit({ ...kenninji, startsAt: '11:45' }, day2, p, 0)).toMatchObject({ reason: 'overlap' });
  expect(checkFit({ ...kenninji, startsAt: '12:30' }, day2, p, 0)).toMatchObject({ reason: 'late' });
});

test('a new stop lands at its time', () => {
  const next = placeByTime(day2, s('park', 0, '14:45', 45, 262, 100));
  expect(next.map((x) => x.id)).toEqual(['kiyomizu', 'sannenzaka', 'soba', 'kenninji', 'park', 'dinner']);
  expect(next[1]!.leg).toEqual(day2[1]!.leg);
  expect(next[4]!.leg!.minutes).toBeGreaterThan(0);
});

test('running late moves lunch and keeps what still fits: screen 4.3', () => {
  const { stops, missed } = runLate(day2, 'soba', 20);
  expect(stops.map((x) => x.startsAt)).toEqual(['08:00', '09:40', '11:50', '13:30', '18:00']);
  expect(missed).toBeUndefined();
  expect(runLate(day2, 'soba', 60).stops[3]!.startsAt).toBe('13:45');
  expect(runLate(day2, 'kenninji', 300).missed?.id).toBe('dinner');
});

test('now, next and when to leave: screen 4.2', () => {
  const r = nowAndNext(day2, '09:41');
  expect([r.now?.id, r.next?.id, r.later.map((x) => x.id)]).toEqual(['sannenzaka', 'soba', ['kenninji', 'dinner']]);
  expect(leaveBy(r.next!)).toBe('11:15');
  expect(nowAndNext(day2, '07:00').now).toBeUndefined();
});

test('best route saves time, keeps booked stops and never makes it worse', () => {
  const mixed = reorder(day2, ['kiyomizu', 'kenninji', 'sannenzaka', 'soba', 'dinner']);
  const best = bestRoute(mixed, {}, 0);
  expect(best.saved).toBeGreaterThan(0);
  expect(best.order.at(-1)).toBe('dinner');
  expect(best.order[0]).toBe('kiyomizu');
  expect(bestRoute(best.stops, {}, 0).saved).toBe(0);
  expect(inOrder(best.stops).at(-1)!.startsAt).toBe('18:00');
});

test('dates', () => {
  expect(formatRange('2027-04-03', '2027-04-07')).toBe('Sat, Apr 3 to Wed, Apr 7, 2027');
  expect(formatShortRange('2027-04-03', '2027-04-07')).toBe('Apr 3 to 7, 2027');
  expect(formatShortRange('2027-07-30', '2027-08-02')).toBe('Jul 30 to Aug 2, 2027');
  expect(formatDate('2027-01-15')).toBe('Fri, Jan 15');
  expect(daysBetween('2026-12-22', '2027-04-03')).toBe(102);
  expect(countdown(102)).toBe('102 days to go');
  expect(tripDays('2027-07-23', '2027-07-25')).toHaveLength(3);
  const july = monthGrid(2027, 6);
  expect(july).toHaveLength(5);
  expect(july[0]!.slice(0, 4)).toEqual([null, null, null, '2027-07-01']);
});
