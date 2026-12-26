import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { weekday } from '@/domain/dates';
import { sharesMatch } from '@/domain/money';
import { bestRoute, inOrder } from '@/domain/schedule';
import { destinationList } from '../sample/destinations';
import { places } from '../sample/places';
import { kyotoTrip, nikkoTrip, summerTrip, type TripBundle } from '../sample/trips';

const now = new Date(2026, 11, 26, 9, 0);
const trips: TripBundle[] = [kyotoTrip('me', now), summerTrip('me', now), nikkoTrip('me', now)];

test.each(trips.map((b) => [b.trip.name, b] as const))('%s fits together', (_, b) => {
  const days = new Set(b.days.map((d) => d.id));
  const people = new Set(b.members.map((m) => m.personId));
  expect(b.stops.every((s) => days.has(s.dayId))).toBe(true);
  expect(b.stops.filter((s) => s.placeId && !places[s.placeId])).toEqual([]);
  expect(b.expenses.filter((e) => !sharesMatch(e.amount, e.shares))).toEqual([]);
  expect(b.expenses.flatMap((e) => [e.paidBy, ...e.shares.map((s) => s.personId)]).filter((p) => !people.has(p))).toEqual([]);
  for (const d of b.days) {
    const stops = inOrder(b.stops.filter((s) => s.dayId === d.id));
    expect(stops.map((s) => s.position)).toEqual(stops.map((_x, i) => i + 1));
  }
});

test('the best route never saves time by breaking the plan', () => {
  const b = trips[0]!;
  for (const d of b.days) {
    const stops = b.stops.filter((s) => s.dayId === d.id);
    const r = bestRoute(stops, places, weekday(d.date));
    expect(r.saved).toBeGreaterThanOrEqual(0);
    expect([...r.order].sort()).toEqual(stops.map((s) => s.id).sort());
  }
});

test('the server has the same places and prices', () => {
  const sql = readFileSync(join(__dirname, '../../../../supabase/migrations/20261226090000_tables.sql'), 'utf8');
  for (const d of destinationList) expect([d.id, sql.includes(`('${d.id}', '${d.name}', '${d.ja}', '${d.photo}', ${d.priceEach})`)]).toEqual([d.id, true]);
  const paid = Object.values(places).filter((p) => p.ticketNeeded);
  expect(paid.length).toBeGreaterThan(0);
  for (const p of paid) expect([p.id, p.priceEach, sql.includes(`('${p.id}', ${p.priceEach})`)]).toEqual([p.id, p.priceEach, true]);
});
