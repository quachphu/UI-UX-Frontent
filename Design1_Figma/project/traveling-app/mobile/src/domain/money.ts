import type { Expense, Id, Payment, Share, Yen } from './types';

const yen = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
export const formatYen = (n: Yen) => `${n < 0 ? '−' : ''}¥${yen.format(Math.abs(Math.round(n)))}`;
export const parseYen = (text: string): Yen => Number(text.replace(/\D/g, '').slice(0, 9)) || 0;

/** Equal split in whole yen. The person who paid takes the leftover yen. */
export function splitEqually(amount: Yen, people: readonly Id[], paidBy: Id): Share[] {
  if (!people.length) return [];
  const base = Math.floor(amount / people.length);
  const left = amount - base * people.length;
  const taker = people.includes(paidBy) ? paidBy : people[0];
  return people.map((personId) => ({ personId, amount: base + (personId === taker ? left : 0) }));
}

export const sharesMatch = (amount: Yen, shares: readonly Share[]) => shares.every((s) => Number.isInteger(s.amount) && s.amount >= 0) && shares.reduce((sum, s) => sum + s.amount, 0) === amount;

/** What each person paid, minus their shares, plus payments sent, minus payments received. */
export function balances(expenses: readonly Expense[], payments: readonly Payment[]): Map<Id, Yen> {
  const out = new Map<Id, Yen>();
  const add = (id: Id, n: Yen) => out.set(id, (out.get(id) ?? 0) + n);
  for (const e of expenses) {
    add(e.paidBy, e.amount);
    for (const s of e.shares) add(s.personId, -s.amount);
  }
  for (const p of payments) {
    add(p.from, p.amount);
    add(p.to, -p.amount);
  }
  return out;
}

export type Transfer = { from: Id; to: Id; amount: Yen };

/** Fewest payments: the person who owes most pays the person who is owed most, then again. */
export function settle(balance: ReadonlyMap<Id, Yen>): Transfer[] {
  const left = [...balance].map(([id, amount]) => ({ id, amount }));
  const out: Transfer[] = [];
  for (let guard = left.length * 2; guard > 0; guard--) {
    const owes = left.reduce((a, b) => (b.amount < a.amount ? b : a), { id: '', amount: 0 });
    const owed = left.reduce((a, b) => (b.amount > a.amount ? b : a), { id: '', amount: 0 });
    const amount = Math.min(-owes.amount, owed.amount);
    if (amount <= 0) break;
    out.push({ from: owes.id, to: owed.id, amount });
    owes.amount += amount;
    owed.amount -= amount;
  }
  return out;
}

export const total = (expenses: readonly Expense[]): Yen => expenses.reduce((sum, e) => sum + e.amount, 0);

export function byCategory(expenses: readonly Expense[]): { label: Expense['category']; amount: Yen }[] {
  const order: Expense['category'][] = ['Stay', 'Trains', 'Food', 'Tickets', 'Other'];
  return order.map((label) => ({ label, amount: total(expenses.filter((e) => e.category === label)) })).filter((x) => x.amount > 0);
}

export type BudgetState = { spentEach: Yen; budgetEach: Yen | null; overEach: Yen; leftForGroup: Yen; state: 'none' | 'ok' | 'warn' | 'over' };

export function budgetState(expenses: readonly Expense[], people: number, budgetEach: Yen | null, warnAt: number | null): BudgetState {
  const spent = total(expenses);
  const spentEach = people ? Math.ceil(spent / people) : 0;
  if (!budgetEach) return { spentEach, budgetEach: null, overEach: 0, leftForGroup: 0, state: 'none' };
  const overEach = Math.max(0, spentEach - budgetEach);
  return {
    spentEach,
    budgetEach,
    overEach,
    leftForGroup: Math.max(0, budgetEach * people - spent),
    state: overEach > 0 ? 'over' : warnAt && spentEach >= budgetEach * warnAt ? 'warn' : 'ok',
  };
}

/** Split by parts: two parts pay twice as much as one. Leftover yen go to the person who paid. */
export function splitByParts(amount: Yen, parts: Readonly<Record<Id, number>>, paidBy: Id): Share[] {
  const people = Object.entries(parts).filter(([, n]) => n > 0);
  const all = people.reduce((sum, [, n]) => sum + n, 0);
  if (!all) return [];
  const shares = people.map(([personId, n]) => ({ personId, amount: Math.floor((amount * n) / all) }));
  const taker = shares.find((s) => s.personId === paidBy) ?? shares[0]!;
  taker.amount += amount - shares.reduce((sum, s) => sum + s.amount, 0);
  return shares;
}
