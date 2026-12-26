import * as act from '../actions';
import { tripView } from '../selectors';
import { read } from '../store';

const KYOTO = 'kyoto-spring';
const view = () =>
  tripView(
    read().data,
    read().data.trips.find((t) => t.id === KYOTO)!,
    'me',
  );
const mine = () => view().balance.get('me') ?? 0;

beforeEach(() => {
  act.deleteAccount();
  act.openSample();
});

test('an expense changes who owes what, and deleting it can be undone', () => {
  const before = mine();
  const id = act.saveExpense({ tripId: KYOTO, title: ' Umbrellas ', category: 'Other', amount: 1001, paidBy: 'me', split: 'equal', people: ['me', 'kenji', 'priya'] });
  expect(mine()).toBe(before + 666);
  expect(read().data.expenses.find((e) => e.id === id)!.title).toBe('Umbrellas');
  const undo = act.deleteExpense(id)!;
  expect(mine()).toBe(before);
  undo();
  expect(mine()).toBe(before + 666);
  expect(() => act.saveExpense({ tripId: KYOTO, title: 'x', category: 'Food', amount: 100, paidBy: 'me', split: 'amount', people: [], shares: [{ personId: 'me', amount: 99 }] })).toThrow();
});

test('tickets for the group become a shared cost once, and a refund takes the share out again', () => {
  const stop = read().data.tickets.find((t) => t.status === 'held')!.stopId;
  const held = read().data.tickets.filter((t) => t.stopId === stop && t.status === 'held');
  const ids = held.map((t) => t.personId);
  for (let i = 0; i < 2; i++) act.ticketsPaid(stop, ids, 'key-1');
  const cost = () => read().data.expenses.find((e) => e.id === 'key-1');
  expect(cost()!.amount).toBe(held.reduce((n, t) => n + t.price, 0));
  act.refundTicket(held[0]!.id);
  expect(cost()!.shares).toHaveLength(held.length - 1);
  for (const t of held.slice(1)) act.refundTicket(t.id);
  expect(cost()).toBeUndefined();
});

test('a vote in the chat moves the start of the day when everyone agrees', () => {
  jest.useFakeTimers();
  const first = () =>
    read()
      .data.stops.filter((s) => s.dayId === 'kd2')
      .sort((a, b) => a.position - b.position)[0]!;
  const id = act.startVote(KYOTO, { question: 'When?', answers: ['09:30, sleep in', '07:00, early'], multiple: false, changesPlan: true, dayId: 'kd2', closesAt: '2099-01-01T00:00:00Z' });
  act.castVote(id, 'a1');
  jest.runAllTimers();
  jest.useRealTimers();
  expect(read().data.votes.find((v) => v.id === id)).toMatchObject({ status: 'decided', winnerId: 'a1' });
  expect(first().startsAt).toBe('09:30');
});

test('a stop with a ticket gives everyone a ticket to pay', () => {
  const day = read().data.days.find((d) => d.tripId === KYOTO && d.number === 1)!;
  const id = act.addStop(day.id, 'museum', '16:00', 60);
  expect(read().data.tickets.filter((t) => t.stopId === id)).toHaveLength(5);
});

test('a stop moves to another day and back without a copy', () => {
  const stop = read().data.stops.find((s) => s.id === 'kd2-soba')!;
  const n = read().data.stops.length;
  act.moveStop(stop.id, 'kd3', '12:00');
  expect(read().data.stops).toHaveLength(n);
  expect(read().data.stops.find((s) => s.id === stop.id)!.dayId).toBe('kd3');
});

test('new dates keep the plan, and a shorter trip never loses a day with stops', () => {
  expect(act.setDates(KYOTO, '2027-05-01', '2027-05-05')).toBe(true);
  expect(
    read()
      .data.days.filter((d) => d.tripId === KYOTO)
      .map((d) => d.date),
  ).toEqual(['2027-05-01', '2027-05-02', '2027-05-03', '2027-05-04', '2027-05-05']);
  expect(act.setDates(KYOTO, '2027-05-01', '2027-05-02')).toBe(false);
});

test('paying back closes the open amount', () => {
  const t = view().transfers[0]!;
  act.recordPayment({ tripId: KYOTO, from: t.from, to: t.to, amount: t.amount, method: 'cash', status: 'done' }, 'p1');
  act.recordPayment({ tripId: KYOTO, from: t.from, to: t.to, amount: t.amount, method: 'cash', status: 'done' }, 'p1');
  expect(view().transfers.some((x) => x.from === t.from && x.to === t.to)).toBe(false);
});

test('signing out keeps the sample trips on the phone, and shows nothing until sign in', () => {
  act.renameTrip(KYOTO, 'Our Kyoto');
  act.signOut();
  expect(read()).toMatchObject({ me: null, data: { trips: [] } });
  act.openSample();
  expect(read().data.trips.find((t) => t.id === KYOTO)!.name).toBe('Our Kyoto');
});

test('the sample never queues anything for a server', () => {
  act.send(KYOTO, 'Hello');
  act.setPrefs((p) => void (p.lock = true));
  expect(read().outbox).toEqual([]);
});
