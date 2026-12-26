/**
 * @jest-environment node
 *
 * The code of the app against the real rules of the database, both in memory.
 * Two phones are played one after the other, because the store is one for the whole app.
 */
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';

type Answer = { data: unknown; error: { code?: string; message: string } | null; status: number };
let worker: Worker;
let user = '';
let broken: Partial<Answer> | null = null;
const open = new Map<string, (a: Answer) => void>();

/** Asks the database, as a signed in person or (without one) as the owner. */
const ask = (sql: string, params: unknown[], as?: string) =>
  new Promise<Answer>((done) => {
    const id = randomUUID();
    open.set(id, done);
    worker.postMessage({ id, user: as, sql, params });
  });
const sql = async (text: string, params: unknown[] = []): Promise<Answer> => (broken ? { data: null, error: { message: 'down' }, status: 0, ...broken } : ask(text, params, user));
const q = (n: string) => `"${n}"`;
const value = (v: unknown) => (v !== null && typeof v === 'object' && !(Array.isArray(v) && v.every((x) => typeof x === 'string')) ? JSON.stringify(v) : v);
const where = (m: Record<string, unknown>, from = 0) =>
  Object.keys(m)
    .map((k, i) => `${q(k)} = $${from + i + 1}`)
    .join(' and ');

/** Speaks like supabase-js, but asks the database in memory. */
const mockCloud = {
  rpc: async (fn: string, args: Record<string, unknown> = {}) => {
    const names = Object.keys(args);
    const r = await sql(
      `select public.${fn}(${names.map((n, i) => `${q(n)} => $${i + 1}`).join(', ')}) as r`,
      names.map((n) => value(args[n])),
    );
    return { ...r, data: r.error ? null : (r.data as { r: unknown }[])[0]?.r };
  },
  from: (t: string) => ({
    insert: (row: Record<string, unknown>) =>
      sql(
        `insert into public.${t} (${Object.keys(row).map(q).join(', ')}) values (${Object.keys(row)
          .map((_, i) => `$${i + 1}`)
          .join(', ')})`,
        Object.values(row).map(value),
      ),
    update: (row: Record<string, unknown>) => ({
      match: (m: Record<string, unknown>) => sql(`update public.${t} set ${where(row).replaceAll(' and ', ', ')} where ${where(m, Object.keys(row).length)}`, [...Object.values(row).map(value), ...Object.values(m)]),
    }),
    delete: () => ({ match: (m: Record<string, unknown>) => sql(`delete from public.${t} where ${where(m)}`, Object.values(m)) }),
  }),
};
jest.mock('../cloud/client', () => ({ cloudReady: true, cloud: () => mockCloud }));

import * as act from '../actions';
import { arrive, flush, refresh } from '../cloud/sync';
import { findTrip, joinTrip, previewTrip } from '../join';
import { setTryOffline } from '../network';
import { change, read } from '../store';
import { tripView } from '../selectors';

const server = join(__dirname, '../../../../supabase');
const people: Record<string, string> = {};

/** Someone signs in on a new phone. */
async function phoneOf(name: string) {
  if (!people[name]) {
    people[name] = randomUUID();
    await ask('insert into auth.users (id, email) values ($1, $2)', [people[name], `${name}@example.com`]);
  }
  await flush();
  user = people[name]!;
  act.startAccount(`${name}@example.com`, 'cloud', user);
  await arrive();
  if (!read().onboarded) {
    act.saveMe({ name });
    act.finishOnboarding();
  }
  await sync();
}
const sync = async () => {
  await refresh();
  expect(read().outbox).toEqual([]);
};
const trip = () => read().data.trips[0]!;

beforeAll(async () => {
  if (!existsSync(join(server, 'node_modules'))) throw new Error('Run "npm ci" in traveling-app/supabase first. These tests use its database.');
  worker = new Worker(join(server, 'tests/worker.mjs'));
  await new Promise<void>((ready, fail) => {
    worker.on('error', fail);
    worker.on('message', (m: { ready?: true; id: string; answer: string }) => {
      if (m.ready) return ready();
      open.get(m.id)?.(JSON.parse(m.answer) as Answer);
      open.delete(m.id);
    });
  });
}, 60_000);
afterAll(() => worker.terminate());

test('a whole trip, from the first vote to being even, on two phones', async () => {
  // Mai starts a trip and asks where to go.
  await phoneOf('Mai');
  act.setDraft({ name: 'Summer', choosing: true, places: ['kanazawa', 'nikko'], start: '2027-07-23', end: '2027-07-25', budgetEach: 80_000 });
  const id = act.createTrip();
  const local = trip();
  await sync();
  expect(trip()).toEqual({ ...local, photo: trip().photo });
  const vote = read().data.votes[0]!;
  act.castVote(vote.id, 'nikko');
  await sync();

  // Kenji joins with the code and votes too.
  const { code } = trip();
  await phoneOf('Kenji');
  expect(read().data.trips).toEqual([]);
  expect(await findTrip('WRONG2')).toEqual({ ok: false, reason: 'unknown' });
  expect(await findTrip(code)).toEqual({ ok: true, tripId: id });
  expect(await previewTrip(code)).toMatchObject({ from: 'Mai', name: 'Summer', budgetEach: 80_000 });
  expect(await joinTrip(code)).toBe(true);
  act.castVote(vote.id, 'nikko');
  expect(act.closeVote(vote.id)).toBe('decided');
  await sync();
  expect(trip()).toMatchObject({ status: 'planned', destinationId: 'nikko', photo: 'nikko' });

  // A plan with a museum ticket, and a stop that moves to the next day.
  const [one, two] = read().data.days;
  const museum = act.addStop(one!.id, 'museum', '10:00', 90);
  const tea = act.addStop(one!.id, 'custom', '14:00', 45, { title: 'Tea house', detail: 'Near the bridge' });
  act.moveStop(tea, two!.id, '15:00');
  await sync();
  expect(
    read()
      .data.stops.map((s) => [s.title, s.dayId === two!.id])
      .sort(),
  ).toEqual([
    ['Kyoto Railway Museum', false],
    ['Tea house', true],
  ]);
  expect(read().data.tickets.map((t) => [t.price, t.status])).toEqual([
    [1500, 'held'],
    [1500, 'held'],
  ]);

  // Kenji pays both tickets and a dinner. The app and the server agree on every yen.
  act.ticketsPaid(museum, [people.Kenji!, people.Mai!], randomUUID());
  act.saveExpense({ tripId: id, title: 'Dinner', category: 'Food', amount: 5001, paidBy: people.Kenji!, split: 'equal', people: [people.Kenji!, people.Mai!] });
  const before = [...tripView(read().data, trip(), user).balance].sort();
  await sync();
  expect([...tripView(read().data, trip(), user).balance].sort()).toEqual(before);
  act.send(id, 'Dinner is in the budget');
  act.send(id, undefined, { type: 'stop', stopId: tea });
  expect(read().data.messages.at(-1)!.state).toBe('waiting');
  await sync();
  expect(read().data.messages.every((m) => m.state === 'sent')).toBe(true);

  // Mai sees it, pays back and is even.
  await phoneOf('Mai');
  expect(read().data.people[user]!.name).toBe('Mai');
  expect(read().data.messages.map((m) => m.text ?? m.card?.type)).toEqual(['Dinner is in the budget', 'stop']);
  expect(read().data.notices.map((n) => n.title)).toEqual(expect.arrayContaining(['Kenji joined', 'You are going to Nikko', 'Kenji added an expense']));
  const debt = tripView(read().data, trip(), user).transfers[0]!;
  expect(debt).toEqual({ from: people.Mai, to: people.Kenji, amount: 4000 });
  act.recordPayment({ tripId: id, from: debt.from, to: debt.to, amount: debt.amount, method: 'card', status: 'done' });
  act.markRead(id);
  act.markNoticesRead();
  await sync();
  expect(tripView(read().data, trip(), user).transfers).toEqual([]);
  expect(read().data.notices.every((n) => n.read)).toBe(true);
  act.setDates(id, '2027-08-01', '2027-08-04');
  act.collectStamp(tea);
  await sync();
  expect(read().data.days.map((d) => d.date)).toEqual(['2027-08-01', '2027-08-02', '2027-08-03', '2027-08-04']);
  expect(read().data.stops.find((s) => s.id === tea)!.visitedAt).toBeTruthy();
});

test('without internet changes wait, and then arrive in order', async () => {
  setTryOffline(true);
  act.send(trip().id, 'From the tunnel');
  act.renameTrip(trip().id, 'Tunnel trip');
  act.setPrefs((p) => void (p.currency = 'EUR'));
  act.setPrefs((p) => void (p.currency = 'USD'));
  await refresh();
  expect(read().outbox).toHaveLength(3);
  setTryOffline(false);
  await sync();
  await phoneOf('Kenji');
  expect(trip().name).toBe('Tunnel trip');
  expect(read().prefs.currency).not.toBe('EUR');
  await phoneOf('Mai');
  expect(read().prefs.currency).toBe('USD');
});

test('a server that is down loses nothing, and a repeated send counts once', async () => {
  broken = { status: 503 };
  act.send(trip().id, 'Still here');
  expect(await flush()).toBe(false);
  expect(read().outbox[0]!.tries).toBe(1);
  const op = read().outbox[0]!;
  broken = null;
  await sync();
  change((s) => void s.outbox.push(op));
  await sync();
  expect(read().data.messages.filter((m) => m.text === 'Still here')).toHaveLength(1);
});

test('what the server refuses goes back to how it was', async () => {
  await phoneOf('Kenji');
  act.renameTrip(trip().id, 'Mine now');
  act.setRole(trip().id, user, 'organizer');
  expect(trip().name).toBe('Mine now');
  await sync();
  expect(trip().name).toBe('Tunnel trip');
  expect(read().data.members.find((m) => m.personId === user)!.role).toBe('traveler');
});

test('food needs are shared only when the person wants it, but never lost', async () => {
  act.saveMe({ foodNeeds: ['Vegan'], foodNote: 'No honey' });
  act.setPrefs((p) => void (p.showFood = false));
  await sync();
  await phoneOf('Mai');
  expect(read().data.people[people.Kenji!]!.foodNeeds).toEqual([]);
  await phoneOf('Kenji');
  expect(read().data.people[user]).toMatchObject({ foodNeeds: ['Vegan'], foodNote: 'No honey' });
});

test('private chat, support message and leaving', async () => {
  const chat = act.openChatWith(people.Mai!);
  act.send(chat, 'Just for you');
  act.writeSupport({ about: 'trip', text: 'Hello', email: 'k@example.com', phone: null });
  await sync();
  act.leaveTrip(trip().id);
  await sync();
  expect(read().data.trips).toEqual([]);
  expect(read().data.chats).toHaveLength(1);
});
