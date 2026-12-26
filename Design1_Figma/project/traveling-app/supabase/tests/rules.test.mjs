import assert from 'node:assert/strict';
import { before, describe, test } from 'node:test';
import { newWorld, randomUUID } from './world.mjs';

/** @type {Awaited<ReturnType<typeof newWorld>>} */
let w;
let mai, kenji, priya, tomas, stranger;
before(async () => {
  w = await newWorld();
  [mai, kenji, priya, tomas, stranger] = await Promise.all(['Mai', 'Kenji', 'Priya', 'Tomás', 'Stranger'].map(w.person));
});
const group = async (opts) => {
  const t = await w.trip(mai, opts);
  await w.join(kenji, t);
  await w.join(priya, t);
  return t;
};
const denied = { code: '42501' };

describe('closed by default', () => {
  test('someone who is not signed in reads and calls nothing', async () => {
    const { rows } = await w.db.query("select tablename from pg_tables where schemaname = 'public'");
    assert.ok(rows.length >= 20);
    for (const { tablename } of rows) await assert.rejects(w.anon(`select * from public.${tablename}`), denied, tablename);
    await assert.rejects(w.anon('select public.my_data()'), denied);
    await assert.rejects(w.anon("select public.preview_trip('AAAAAA')"), denied);
  });
  test('every table has row level security', async () => {
    const { rows } = await w.db.query("select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname in ('public', 'private') and c.relkind = 'r' and not c.relrowsecurity");
    assert.deepEqual(rows, []);
  });
  test('helpers without a check cannot be called from the app', async () => {
    for (const f of ["private.tell(null, null, '{}', '', '', '', '')", 'private.tickets_paid(null, null, null, null)', 'private.decide(null, null)', "private.ping('trip:x')", 'private.new_code()', 'private.name_of(null)']) await assert.rejects(mai.run(`select ${f}`), denied, f);
    await assert.rejects(mai.run('select * from private.settings'), denied);
  });
  test('every function with more rights has a fixed search path', async () => {
    const { rows } = await w.db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and (p.proconfig is null or not 'search_path=\"\"' = any (p.proconfig))");
    assert.deepEqual(rows, []);
  });
});

describe('trips and people', () => {
  test('a stranger sees nothing of a trip, a member sees all of it', async () => {
    const t = await group();
    await w.saveDay(kenji, t.days[0].id, [w.stop()]);
    const theirs = await stranger.data();
    for (const k of ['trips', 'members', 'days', 'stops', 'votes', 'expenses', 'messages', 'chats']) assert.equal(theirs[k].length, 0, k);
    assert.deepEqual(Object.keys(theirs.people), [stranger.id]);
    const ours = await priya.data();
    assert.ok(ours.trips.some((x) => x.id === t.id && x.start === '2027-04-03' && x.destinationId === 'kyoto'));
    assert.equal(ours.days.filter((d) => d.tripId === t.id).length, 3);
    assert.equal(ours.people[kenji.id].name, 'Kenji');
  });
  test('making the same trip twice makes one trip', async () => {
    const t = await w.trip(mai);
    const again = await mai.run('select public.create_trip($1, $2) as code', [{ id: t.id, name: 'Spring', start: '2027-04-03', end: '2027-04-05' }, '[]']);
    assert.equal(again[0].code, t.code);
    assert.match(t.code, /^[2-9A-HJKMNP-Z]{6}$/);
  });
  test('the preview shows no plan and no costs, and guessing codes is stopped', async () => {
    const t = await w.trip(mai);
    const [{ p }] = await tomas.run('select public.preview_trip($1) as p', [t.code.toLowerCase()]);
    assert.deepEqual(Object.keys(p).sort(), ['budgetEach', 'end', 'from', 'member', 'name', 'people', 'photo', 'start', 'tripId']);
    const guesser = await w.person('Guesser');
    const ask = async (c) => (await guesser.run('select public.preview_trip($1) as p', [c]))[0].p;
    for (let i = 0; i < 10; i++) assert.equal((await ask('ZZZZZZ')).problem, 'unknown');
    assert.equal((await ask(t.code)).problem, 'slow_down');
    assert.equal(await w.join(guesser, t), null);
  });
  test('a trip that is over cannot be joined', async () => {
    const t = await w.trip(mai, { start: '2020-01-01' });
    assert.equal((await tomas.run('select public.preview_trip($1) as p', [t.code]))[0].p.problem, 'ended');
    assert.equal(await w.join(tomas, t), null);
  });
  test('an invite gives its role once', async () => {
    const t = await w.trip(mai);
    await mai.run("insert into public.invites (id, trip_id, name, role, status, expires_at) values ($1, $2, 'Tomás', 'guest', 'waiting', now() + interval '7 days')", [randomUUID(), t.id]);
    await w.join(tomas, t);
    const d = await mai.data();
    assert.equal(d.members.find((m) => m.tripId === t.id && m.personId === tomas.id).role, 'guest');
    assert.equal(d.invites.find((i) => i.tripId === t.id).status, 'used');
    await assert.rejects(mai.run("insert into public.invites (trip_id, name, role) values ($1, 'X', 'organizer')", [t.id]));
  });
  test('only organizers change the trip, its dates and roles', async () => {
    const t = await group();
    await kenji.run("update public.trips set name = 'Mine' where id = $1", [t.id]);
    assert.equal((await mai.data()).trips.find((x) => x.id === t.id).name, 'Spring');
    await assert.rejects(kenji.run("select public.set_role($1, $2, 'organizer')", [t.id, kenji.id]), denied);
    await assert.rejects(mai.run("update public.trips set code = 'AAAAAA' where id = $1", [t.id]), denied);
    await mai.run("update public.trips set name = 'Ours' where id = $1", [t.id]);
    assert.equal((await kenji.data()).trips.find((x) => x.id === t.id).name, 'Ours');
  });
  test('one person cannot make trips without end', async () => {
    const eager = await w.person('Eager');
    for (let i = 0; i < 20; i++) await w.trip(eager, { today: true });
    await assert.rejects(w.trip(eager, { today: true }), /too_many_trips/);
  });
  test('nobody can add themselves to a trip or raise their own role', async () => {
    const t = await group();
    await assert.rejects(stranger.run("insert into public.members (trip_id, person_id, role) values ($1, $2, 'organizer')", [t.id, stranger.id]), denied);
    await assert.rejects(kenji.run("update public.members set role = 'organizer' where person_id = $1", [kenji.id]), denied);
  });
  test('a trip keeps one organizer', async () => {
    const t = await group();
    await assert.rejects(mai.run("select public.set_role($1, $2, 'guest')", [t.id, mai.id]), /last_organizer/);
    await assert.rejects(mai.run('select public.leave_trip($1, $2)', [t.id, mai.id]), /last_organizer/);
    await assert.rejects(kenji.run('select public.leave_trip($1, $2)', [t.id, priya.id]), denied);
    await mai.run("select public.set_role($1, $2, 'organizer')", [t.id, kenji.id]);
    await mai.run('select public.leave_trip($1, $2)', [t.id, mai.id]);
    assert.ok(!(await mai.data()).trips.some((x) => x.id === t.id));
  });
  test('the last person takes the trip along', async () => {
    const t = await w.trip(mai);
    await mai.run('select public.leave_trip($1, $2)', [t.id, mai.id]);
    assert.equal((await w.db.query('select 1 from public.trips where id = $1', [t.id])).rows.length, 0);
  });
  test('new dates keep the days, but never drop a day with stops', async () => {
    const t = await group();
    await w.saveDay(mai, t.days[2].id, [w.stop()]);
    const set = (days, a, b) => mai.run('select public.set_dates($1, $2, $3, $4)', [t.id, a, b, JSON.stringify(days)]);
    await assert.rejects(set(t.days.slice(0, 2), '2027-05-01', '2027-05-02'), /day_has_stops/);
    await set(t.days, '2027-05-01', '2027-05-03');
    const d = (await mai.data()).days.filter((x) => x.tripId === t.id);
    assert.deepEqual(d.map((x) => x.date), ['2027-05-01', '2027-05-02', '2027-05-03']);
    assert.equal(d[2].id, t.days[2].id);
  });
});

describe('guests', () => {
  test('a guest sees plan and chat, not the money, and changes nothing', async () => {
    const t = await group({ choosing: true });
    await mai.run("select public.set_role($1, $2, 'guest')", [t.id, priya.id]);
    await kenji.run('select public.save_expense($1)', [{ id: randomUUID(), tripId: t.id, title: 'Tea', category: 'Food', amount: 900, paidBy: kenji.id, split: 'amount', shares: [{ personId: kenji.id, amount: 900 }] }]);
    const d = await priya.data();
    assert.ok(d.trips.some((x) => x.id === t.id));
    assert.equal(d.expenses.filter((x) => x.tripId === t.id).length, 0);
    await assert.rejects(w.saveDay(priya, t.days[0].id, [w.stop()]), denied);
    await assert.rejects(priya.run('select public.cast_ballot($1, $2)', [t.vote.id, 'nikko']), denied);
    await assert.rejects(priya.run("insert into public.messages (id, chat_id, text) values ($1, $2, 'hi')", [randomUUID(), t.id]), denied);
  });
});

describe('votes', () => {
  const cast = (p, t, o) => p.run('select public.cast_ballot($1, $2)', [t.vote.id, o]);
  const close = async (p, t) => (await p.run('select public.close_vote($1) as r', [t.vote.id]))[0].r;
  test('one vote each, and the winner sets the place', async () => {
    const t = await group({ choosing: true });
    await cast(mai, t, 'nikko');
    await cast(mai, t, 'kanazawa');
    await cast(kenji, t, 'kanazawa');
    await assert.rejects(cast(mai, t, 'paris'), /no_such_answer/);
    await assert.rejects(close(kenji, t), /not_yet/);
    await cast(priya, t, 'naoshima');
    assert.equal(await close(kenji, t), 'decided');
    const d = await priya.data();
    const trip = d.trips.find((x) => x.id === t.id);
    assert.deepEqual([trip.status, trip.destinationId, trip.photo], ['planned', 'kanazawa', 'kanazawa']);
    assert.ok(d.days.filter((x) => x.tripId === t.id).every((x) => x.area === 'Kanazawa'));
    await assert.rejects(cast(mai, t, 'nikko'), /vote_is_closed/);
    assert.equal(await close(mai, t), 'decided');
  });
  test('a tie can go to the cheaper place or to a new round', async () => {
    const a = await group({ choosing: true });
    await cast(mai, a, 'kanazawa');
    await cast(kenji, a, 'naoshima');
    assert.equal(await close(mai, a), 'tied');
    await priya.run("select public.break_tie($1, 'cheaper')", [a.vote.id]);
    assert.equal((await mai.data()).trips.find((x) => x.id === a.id).destinationId, 'kanazawa');
    const b = await group({ choosing: true });
    await cast(mai, b, 'kanazawa');
    await cast(kenji, b, 'naoshima');
    await close(mai, b);
    await priya.run("select public.break_tie($1, 'again')", [b.vote.id]);
    const d = await mai.data();
    const v = d.votes.find((x) => x.id === b.vote.id);
    assert.deepEqual([v.status, v.options.map((o) => o.id)], ['open', ['kanazawa', 'naoshima']]);
    assert.equal(d.ballots.filter((x) => x.voteId === v.id).length, 0);
  });
  test('anyone who votes can add a place from the list', async () => {
    const t = await group({ choosing: true });
    for (let i = 0; i < 2; i++) await kenji.run("select public.add_answer($1, 'kyoto')", [t.vote.id]);
    assert.equal((await mai.data()).votes.find((v) => v.id === t.vote.id).options.length, 4);
    await assert.rejects(kenji.run("select public.add_answer($1, 'atlantis')", [t.vote.id]), /no_such_answer/);
    await assert.rejects(kenji.run("update public.votes set options = '[1]' where id = $1", [t.vote.id]), denied);
  });
  test('ballots cannot be written for someone else', async () => {
    const t = await group({ choosing: true });
    await assert.rejects(mai.run('insert into public.ballots values ($1, $2, $3)', [t.vote.id, kenji.id, 'nikko']), denied);
    await cast(kenji, t, 'nikko');
    await mai.run('delete from public.ballots where vote_id = $1', [t.vote.id]);
    assert.equal((await mai.data()).ballots.filter((b) => b.voteId === t.vote.id).length, 1);
  });
  test('a question in the chat, with several answers', async () => {
    const t = await group();
    const id = randomUUID();
    await kenji.run("insert into public.votes (id, trip_id, kind, question, options, multiple, changes_plan, closes_at, status) values ($1, $2, 'question', 'When?', $3, true, false, now() + interval '1 hour', 'open')", [id, t.id, JSON.stringify([{ id: 'a1', label: '08:00' }, { id: 'a2', label: '10:00' }])]);
    for (const o of ['a1', 'a2', 'a2']) await mai.run('select public.cast_ballot($1, $2)', [id, o]);
    assert.deepEqual((await mai.data()).ballots.filter((b) => b.voteId === id).map((b) => b.optionId), ['a1']);
    await assert.rejects(stranger.run("insert into public.votes (id, trip_id, kind, question, options, closes_at, status) values ($1, $2, 'question', 'x', '[1]', now(), 'open')", [randomUUID(), t.id]), denied);
  });
});

describe('plan', () => {
  test('a day is saved whole, and a stop can move to another day', async () => {
    const t = await group();
    const a = w.stop({ title: 'Temple' });
    const b = w.stop({ position: 2, title: 'Soba', startsAt: '12:00', leg: { mode: 'walk', minutes: 9 } });
    await w.saveDay(kenji, t.days[0].id, [a, b]);
    await w.saveDay(kenji, t.days[1].id, [{ ...b, position: 1 }]);
    await w.saveDay(kenji, t.days[0].id, [a]);
    const s = (await mai.data()).stops.filter((x) => t.days.some((d) => d.id === x.dayId));
    assert.deepEqual(s.map((x) => [x.title, t.days.findIndex((d) => d.id === x.dayId)]).sort(), [['Soba', 1], ['Temple', 0]]);
  });
  test('stops of another group cannot be taken', async () => {
    const t = await group();
    const a = w.stop();
    await w.saveDay(mai, t.days[0].id, [a]);
    const theirs = await w.trip(stranger);
    await assert.rejects(w.saveDay(stranger, theirs.days[0].id, [a]), denied);
    await assert.rejects(w.saveDay(stranger, t.days[0].id, []), denied);
  });
  test('a stamp marks the visit', async () => {
    const t = await group();
    const a = w.stop();
    await w.saveDay(mai, t.days[0].id, [a]);
    await kenji.run("insert into public.stamps (id, place, kanji, date, ink, trip_id, stop_id, collected_at) values ($1, 'Kiyomizu', '清水', '2027-04-03', 'shu', $2, $3, now())", [randomUUID(), t.id, a.id]);
    assert.ok((await mai.data()).stops.find((s) => s.id === a.id).visitedAt);
    assert.equal((await mai.data()).stamps.length, 0);
  });
});

describe('money', () => {
  const cost = (t, over = {}) => ({ id: randomUUID(), tripId: t.id, title: 'Dinner', category: 'Food', amount: 1000, paidBy: mai.id, split: 'equal', shares: [{ personId: mai.id, amount: 334 }, { personId: kenji.id, amount: 333 }, { personId: priya.id, amount: 333 }], ...over });
  const save = (p, e) => p.run('select public.save_expense($1)', [e]);
  test('shares have to match the total, and only the group can be in a cost', async () => {
    const t = await group();
    const e = cost(t);
    await save(mai, e);
    await save(mai, e);
    assert.equal((await kenji.data()).expenses.filter((x) => x.tripId === t.id).length, 1);
    await assert.rejects(save(mai, cost(t, { amount: 999 })), /shares_do_not_match/);
    await assert.rejects(save(mai, cost(t, { shares: [{ personId: stranger.id, amount: 1000 }] })), /not_in_this_trip/);
    await assert.rejects(save(mai, cost(t, { paidBy: stranger.id })), /not_in_this_trip/);
    await assert.rejects(save(stranger, cost(t)), denied);
    await kenji.run('delete from public.expenses where id = $1', [e.id]);
    assert.equal((await mai.data()).expenses.filter((x) => x.id === e.id).length, 0);
  });
  test('payments are written by the person who paid, or for cash that arrived', async () => {
    const t = await group();
    const pay = (p, from, to, method) => p.run("insert into public.payments (id, trip_id, from_id, to_id, amount, method, status) values ($1, $2, $3, $4, 500, $5, 'done')", [randomUUID(), t.id, from.id, to.id, method]);
    await pay(kenji, kenji, mai, 'card');
    await pay(mai, priya, mai, 'cash');
    await assert.rejects(pay(mai, priya, mai, 'card'), denied);
    await assert.rejects(pay(kenji, priya, mai, 'cash'), denied);
    await assert.rejects(pay(kenji, kenji, stranger, 'card'), denied);
    assert.ok((await mai.data()).notices.some((n) => n.title === 'Kenji paid you back' && n.detail === '¥500'));
  });
  test('tickets: the server sets the price, one payment counts once, a refund fixes the shared cost', async () => {
    const t = await group();
    const museum = w.stop({ placeId: 'museum', title: 'Kyoto Railway Museum' });
    await w.saveDay(mai, t.days[1].id, [museum]);
    const mine = async () => (await mai.data()).tickets.filter((x) => x.stopId === museum.id);
    assert.deepEqual((await mine()).map((x) => [x.price, x.status]), [[1500, 'held'], [1500, 'held'], [1500, 'held']]);
    await w.join(tomas, t);
    assert.equal((await mine()).length, 4);
    const key = randomUUID();
    const pay = () => mai.run('select public.pay_tickets($1, $2, $3)', [museum.id, [mai.id, kenji.id], key]);
    await pay();
    await pay();
    const d = await mai.data();
    const e = d.expenses.find((x) => x.id === key);
    assert.deepEqual([e.amount, e.title, e.shares.length], [3000, 'Museum tickets', 2]);
    await assert.rejects(w.saveDay(mai, t.days[1].id, []), /stop_has_paid_tickets/);
    await assert.rejects(save(mai, { ...e, amount: 1, shares: [{ personId: mai.id, amount: 1 }] }), /paid_tickets/);
    const his = (await mine()).find((x) => x.personId === kenji.id);
    await assert.rejects(priya.run('select public.request_refund($1)', [his.id]), denied);
    await kenji.run('select public.request_refund($1)', [his.id]);
    const after = (await mai.data()).expenses.find((x) => x.id === key);
    assert.deepEqual([after.amount, after.shares.length], [1500, 1]);
    await assert.rejects(mai.run("update public.tickets set status = 'paid', paid_by = $1 where id = $2", [mai.id, his.id]), denied);
  });
  test('without test payments the app cannot say that it paid', async () => {
    const t = await group();
    const museum = w.stop({ placeId: 'museum', title: 'Museum' });
    await w.saveDay(mai, t.days[0].id, [museum]);
    await w.db.exec("update private.settings set value = 'false' where key = 'test_payments'");
    await assert.rejects(mai.run('select public.pay_tickets($1, $2, $3)', [museum.id, [mai.id], randomUUID()]), /payments_need_a_receipt/);
    await w.db.exec("update private.settings set value = 'true' where key = 'test_payments'");
  });
});

describe('chat', () => {
  test('messages have the right sender and stay in the group', async () => {
    const t = await group();
    const say = (p, chat, text) => p.run('insert into public.messages (id, chat_id, text) values ($1, $2, $3)', [randomUUID(), chat, text]);
    await say(mai, t.id, 'Hello');
    await assert.rejects(say(stranger, t.id, 'Let me in'), denied);
    await assert.rejects(mai.run("insert into public.messages (chat_id, from_id, text) values ($1, $2, 'I am Kenji')", [t.id, kenji.id]), denied);
    assert.deepEqual((await kenji.data()).messages.filter((m) => m.chatId === t.id).map((m) => [m.from, m.text]), [[mai.id, 'Hello']]);
    await kenji.run('select public.mark_read($1)', [t.id]);
    assert.ok((await kenji.data()).chats.find((c) => c.id === t.id).readAt);
  });
  test('two people get one private chat, and only when they share a trip', async () => {
    await group();
    const open = async (p, to) => (await p.run('select public.open_direct_chat($1, $2) as id', [randomUUID(), to.id]))[0].id;
    const id = await open(mai, kenji);
    assert.equal(await open(kenji, mai), id);
    await assert.rejects(open(stranger, mai), denied);
    await mai.run("insert into public.messages (id, chat_id, text) values ($1, $2, 'Just us')", [randomUUID(), id]);
    assert.ok(!(await priya.data()).messages.some((m) => m.chatId === id));
    assert.equal((await kenji.data()).chats.find((c) => c.id === id).personId, mai.id);
  });
});

describe('live updates and files', () => {
  test('a change is told once to the trip, and only members can listen', async () => {
    const t = await group();
    await w.db.exec('truncate realtime.messages');
    await w.saveDay(mai, t.days[0].id, [w.stop(), w.stop({ position: 2 })]);
    const { rows } = await w.db.query('select topic, event, private from realtime.messages');
    assert.equal(rows.filter((r) => r.topic === `trip:${t.id}`).length, 1);
    assert.ok(rows.every((r) => r.event === 'changed' && r.private));
    assert.ok(await kenji.topic(`trip:${t.id}`));
    assert.ok(!(await stranger.topic(`trip:${t.id}`)));
    assert.ok(!(await stranger.topic(`person:${mai.id}`)));
  });
  test('files follow the chat', async () => {
    const t = await group();
    const put = (p) => p.run("insert into storage.objects (bucket_id, name) values ('trip-files', $1)", [`${t.id}/${randomUUID()}.jpg`]);
    await put(mai);
    await assert.rejects(put(stranger), denied);
    assert.equal((await kenji.run('select 1 from storage.objects')).length > 0, true);
    assert.equal((await stranger.run('select 1 from storage.objects')).length, 0);
  });
});

describe('accounts', () => {
  test('settings are private', async () => {
    await mai.run('update public.accounts set settings = $1', [{ phone: '123' }]);
    assert.deepEqual((await mai.data()).settings, { phone: '123' });
    assert.deepEqual((await kenji.data()).settings, {});
    await assert.rejects(mai.run('update public.profiles set slot = 5'), denied);
    await kenji.run("update public.profiles set name = 'Hacked' where id = $1", [mai.id]);
    assert.equal((await mai.data()).people[mai.id].name, 'Mai');
  });
  test('deleting an account keeps the costs of the group', async () => {
    const leo = await w.person('Leo');
    const t = await w.trip(leo);
    await w.join(kenji, t);
    const e = { id: randomUUID(), tripId: t.id, title: 'Taxi', category: 'Trains', amount: 800, paidBy: leo.id, split: 'equal', shares: [{ personId: leo.id, amount: 400 }, { personId: kenji.id, amount: 400 }] };
    await leo.run('select public.save_expense($1)', [e]);
    await leo.run('select public.delete_account()');
    const d = await kenji.data();
    assert.equal(d.people[leo.id].name, 'Former traveler');
    assert.equal(d.expenses.find((x) => x.id === e.id).amount, 800);
    assert.equal(d.members.find((m) => m.tripId === t.id && m.personId === kenji.id).role, 'organizer');
    assert.equal((await w.db.query('select 1 from auth.users where id = $1', [leo.id])).rows.length, 0);
  });
  test('support messages can be sent, not read', async () => {
    await mai.run("insert into public.support_messages (id, about, text, email) values ($1, 'payment', 'Help', 'mai@example.com')", [randomUUID()]);
    await assert.rejects(mai.run('select * from public.support_messages'), denied);
  });
});
