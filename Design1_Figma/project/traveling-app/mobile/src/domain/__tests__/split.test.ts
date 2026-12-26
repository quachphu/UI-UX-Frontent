import { places } from '@/data/sample/places';
import { findTopics } from '@/features/profile/help';
import { costEach } from '../costs';
import { sharesMatch, splitByParts } from '../money';
import { clash, freeSlots, startAt } from '../schedule';
import type { Stop } from '../types';

const stop = (id: string, position: number, startsAt: string, minutes = 60, over: Partial<Stop> = {}): Stop => ({ id, dayId: 'd', position, title: id, startsAt, minutes, detail: '', booked: false, at: { x: 0, y: 0 }, ...over });

test('two parts pay twice as much, and no yen gets lost', () => {
  expect(splitByParts(900, { a: 2, b: 1, c: 0 }, 'a')).toEqual([
    { personId: 'a', amount: 600 },
    { personId: 'b', amount: 300 },
  ]);
  for (const total of [1, 100, 1001, 99_999]) expect(sharesMatch(total, splitByParts(total, { a: 3, b: 1, c: 2 }, 'b'))).toBe(true);
  expect(splitByParts(900, { a: 0 }, 'a')).toEqual([]);
});

test('a day can start at another time, and booked stops stay', () => {
  const day = [stop('temple', 1, '08:00'), stop('lunch', 2, '12:00', 60, { booked: true })];
  expect(startAt(day, '09:30').map((s) => [s.id, s.startsAt])).toEqual([
    ['temple', '09:30'],
    ['lunch', '12:00'],
  ]);
  expect(clash(day)).toBeUndefined();
  expect(clash([stop('long', 1, '08:00', 300), day[1]!])?.id).toBe('lunch');
});

test('free times do not touch other stops', () => {
  const day = [stop('temple', 1, '08:00', 90), stop('lunch', 2, '12:00', 60, { booked: true })];
  const slots = freeSlots(day, stop('tea', 0, '10:00', 45), undefined, 1);
  expect(slots.length).toBeGreaterThan(0);
  for (const { startsAt } of slots) expect(startsAt >= '09:30' && (startsAt <= '11:15' || startsAt >= '13:00')).toBe(true);
});

test('what a stop costs each person', () => {
  expect(costEach(stop('m', 1, '10:00'), places.museum)).toBe(1500);
  expect(costEach(stop('x', 1, '10:00'), undefined)).toBe(0);
});

test('help finds words in any order', () => {
  expect(findTopics('refund cancel').length).toBeGreaterThan(0);
  expect(findTopics('zebra')).toEqual([]);
});
