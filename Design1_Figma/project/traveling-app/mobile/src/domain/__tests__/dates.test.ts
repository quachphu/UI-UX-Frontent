import { addDays, countdown, formatRange, formatShortRange, formatWhen, monthGrid, tripDays } from '../dates';

test('days go over months, years and February 29', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(tripDays('2028-02-28', '2028-03-01')).toEqual(['2028-02-28', '2028-02-29', '2028-03-01']);
});

test('dates in words', () => {
  expect(formatRange('2027-04-03', '2027-04-07')).toBe('Sat, Apr 3 to Wed, Apr 7, 2027');
  expect(formatRange('2027-04-03', '2027-04-03')).toBe('Sat, Apr 3, 2027');
  expect(formatShortRange('2027-04-03', '2027-04-07')).toBe('Apr 3 to 7, 2027');
  expect(formatShortRange('2027-04-30', '2027-05-02')).toBe('Apr 30 to May 2, 2027');
  expect([5, 1, 0, -1].map(countdown)).toEqual(['5 days to go', 'Tomorrow', 'Today', 'Finished']);
});

test('a month starts on Monday', () => {
  const april = monthGrid(2027, 3);
  expect(april[0]).toEqual([null, null, null, '2027-04-01', '2027-04-02', '2027-04-03', '2027-04-04']);
  expect(april.at(-1)!.slice(0, 5)).toEqual(['2027-04-26', '2027-04-27', '2027-04-28', '2027-04-29', '2027-04-30']);
});

test('short times for lists', () => {
  const now = new Date(2026, 11, 26, 12, 0);
  expect(formatWhen(new Date(2026, 11, 26, 9, 5).toISOString(), now)).toBe('09:05');
  expect(formatWhen(new Date(2026, 11, 24, 9, 5).toISOString(), now)).toBe('Thu');
  expect(formatWhen(new Date(2026, 10, 2, 9, 5).toISOString(), now)).toBe('Nov 2');
});
