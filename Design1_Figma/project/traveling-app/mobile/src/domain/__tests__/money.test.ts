import { balances, budgetState, byCategory, formatYen, parseYen, settle, sharesMatch, splitEqually } from '../money';
import type { Expense } from '../types';

const five = ['mai', 'kenji', 'priya', 'tomas', 'elise'];
const paid = (paidBy: string, amount: number, category: Expense['category'] = 'Other'): Expense => ({
  id: paidBy + amount,
  tripId: 't',
  title: '',
  category,
  amount,
  paidBy,
  split: 'equal',
  shares: splitEqually(amount, five, paidBy),
  at: '',
});
const kyoto = [paid('kenji', 168_000, 'Stay'), paid('mai', 70_850, 'Trains'), paid('priya', 25_000, 'Food'), paid('tomas', 6_150, 'Food')];

test('the example in the build spec: screen 9.1', () => {
  const b = balances(kyoto, []);
  expect(Object.fromEntries(b)).toEqual({ kenji: 114_000, mai: 16_850, priya: -29_000, tomas: -47_850, elise: -54_000 });
  expect(settle(b)).toEqual([
    { from: 'elise', to: 'kenji', amount: 54_000 },
    { from: 'tomas', to: 'kenji', amount: 47_850 },
    { from: 'priya', to: 'mai', amount: 16_850 },
    { from: 'priya', to: 'kenji', amount: 12_150 },
  ]);
});

test('after Mai pays for all five museum tickets', () => {
  const t = settle(balances([...kyoto, paid('mai', 7_500, 'Tickets')], []));
  expect(t).toEqual(
    expect.arrayContaining([
      { from: 'elise', to: 'kenji', amount: 55_500 },
      { from: 'tomas', to: 'kenji', amount: 49_350 },
      { from: 'priya', to: 'kenji', amount: 7_650 },
      { from: 'priya', to: 'mai', amount: 22_850 },
    ]),
  );
  expect(t).toHaveLength(4);
});

test('the person who paid takes the leftover yen', () => {
  expect(splitEqually(1_000, ['a', 'b', 'c'], 'b')).toEqual([
    { personId: 'a', amount: 333 },
    { personId: 'b', amount: 334 },
    { personId: 'c', amount: 333 },
  ]);
  expect(splitEqually(100, ['a', 'b', 'c'], 'someone else')[0]!.amount).toBe(34);
  expect(splitEqually(100, [], 'a')).toEqual([]);
});

test('money never appears or disappears, whatever the amounts', () => {
  for (let i = 0; i < 300; i++) {
    const list = Array.from({ length: 6 }, (_, n) => paid(five[(i + n) % 5]!, ((i * 7919 + n * 104_729) % 90_000) + 1));
    const b = balances(list, []);
    expect([...b.values()].reduce((x, y) => x + y, 0)).toBe(0);
    const moves = settle(b);
    expect(moves.length).toBeLessThanOrEqual(4);
    const after = balances(
      list,
      moves.map((m, k) => ({ ...m, id: String(k), tripId: 't', method: 'cash', status: 'done', at: '' })),
    );
    expect([...after.values()].every((v) => v === 0)).toBe(true);
  }
});

test('shares by hand have to match the total', () => {
  expect(
    sharesMatch(100, [
      { personId: 'a', amount: 60 },
      { personId: 'b', amount: 40 },
    ]),
  ).toBe(true);
  expect(sharesMatch(100, [{ personId: 'a', amount: 60 }])).toBe(false);
  expect(
    sharesMatch(1, [
      { personId: 'a', amount: 0.5 },
      { personId: 'b', amount: 0.5 },
    ]),
  ).toBe(false);
});

test('budget: fine, warning at 80 percent, over', () => {
  expect(budgetState(kyoto, 5, 90_000, 0.8)).toMatchObject({ spentEach: 54_000, leftForGroup: 180_000, state: 'ok' });
  expect(budgetState(kyoto, 5, 60_000, 0.8).state).toBe('warn');
  expect(budgetState(kyoto, 5, 60_000, null).state).toBe('ok');
  expect(budgetState(kyoto, 5, 50_000, 0.8)).toMatchObject({ overEach: 4_000, leftForGroup: 0, state: 'over' });
  expect(budgetState(kyoto, 5, null, 0.8).state).toBe('none');
});

test('categories and formats', () => {
  expect(byCategory(kyoto)).toEqual([
    { label: 'Stay', amount: 168_000 },
    { label: 'Trains', amount: 70_850 },
    { label: 'Food', amount: 31_150 },
  ]);
  expect(formatYen(168000)).toBe('¥168,000');
  expect(formatYen(-5)).toBe('−¥5');
  expect(parseYen('¥4,0a00')).toBe(4000);
});
