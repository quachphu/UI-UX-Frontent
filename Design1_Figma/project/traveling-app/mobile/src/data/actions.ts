import { addDays, formatShortRange, localDate, tripDays } from '@/domain/dates';
import { splitEqually, sharesMatch } from '@/domain/money';
import { placeByTime, runLate, startAt, toMinutes, toTime, without } from '@/domain/schedule';
import type { Category, Checkout, Expense, Id, MessageCard, PayCard, Payment, Role, Share, Stop, Trip, Vote, Yen } from '@/domain/types';
import { castBallot, removeBallots, result } from '@/domain/votes';
import { onTheWay, places, savedByGroup } from './sample/places';
import { friends } from './sample/people';
import { destinations } from './sample/destinations';
import { destinationVote, emptyDays, kanazawaDay, kyotoTrip, nikkoTrip, oldStamps, onTheRoad, privateChats, sampleNotices, summerTrip, type TripBundle } from './sample/trips';
import { defaultPrefs, emptyData, emptyProfile, newDraft, type Data, type Draft, type State } from './state';
import { settingsOf } from './cloud/wire';
import { change, isSample, newId, now, read } from './store';

const row = (value: object) => ({ ...value }) as Record<string, unknown>;
const upsert = (table: string, value: object) => ({ kind: 'upsert' as const, table, row: row(value) });
const remove = (table: string, match: object) => ({ kind: 'delete' as const, table, match: row(match) });
const rpc = (fn: string, args: object) => ({ kind: 'rpc' as const, fn, args: row(args) });
const saveSettings = (s: State) => (s.me ? [upsert('accounts', { personId: s.me, settings: settingsOf(s) })] : []);
const iso = () => now().toISOString();

// ---------------------------------------------------------------- Account

const mai = { id: 'me', name: 'Mai', slot: 1, foodNeeds: ['No raw fish'], foodNote: 'I can eat cooked fish' };

export function addBundle(data: Data, b: TripBundle) {
  const id = b.trip.id;
  const stopDays = new Set(b.days.map((d) => d.id));
  const votes = new Set(b.votes.map((v) => v.id));
  dropTrip(data, id);
  data.trips.push(b.trip);
  data.members.push(...b.members);
  data.days.push(...b.days);
  data.stops = data.stops.filter((s) => !stopDays.has(s.dayId)).concat(b.stops);
  data.votes.push(...b.votes);
  data.ballots = data.ballots.filter((x) => !votes.has(x.voteId)).concat(b.ballots);
  data.tickets.push(...b.tickets);
  data.expenses.push(...b.expenses);
  data.payments.push(...b.payments);
  data.chats.push(b.chat);
  data.messages.push(...b.messages);
}

export function dropTrip(data: Data, id: Id) {
  const days = new Set(data.days.filter((d) => d.tripId === id).map((d) => d.id));
  const votes = new Set(data.votes.filter((v) => v.tripId === id).map((v) => v.id));
  data.trips = data.trips.filter((t) => t.id !== id);
  data.members = data.members.filter((x) => x.tripId !== id);
  data.stops = data.stops.filter((x) => !days.has(x.dayId));
  data.days = data.days.filter((x) => x.tripId !== id);
  data.ballots = data.ballots.filter((x) => !votes.has(x.voteId));
  data.votes = data.votes.filter((x) => x.tripId !== id);
  data.tickets = data.tickets.filter((x) => x.tripId !== id);
  data.expenses = data.expenses.filter((x) => x.tripId !== id);
  data.payments = data.payments.filter((x) => x.tripId !== id);
  data.messages = data.messages.filter((x) => x.chatId !== id);
  data.chats = data.chats.filter((x) => x.id !== id);
}

/** The sample account: Mai, with four friends and three trips. */
export function openSample() {
  change((s) => {
    const kept = s.vault.sample;
    s.mode = 'sample';
    s.outbox = [];
    if (kept) {
      Object.assign(s, kept);
      delete s.vault.sample;
      return;
    }
    const at = new Date();
    s.me = 'me';
    s.onboarded = true;
    s.clockShift = 0;
    s.data = emptyData();
    s.data.people = { me: mai, ...friends };
    addBundle(s.data, kyotoTrip('me', at));
    addBundle(s.data, summerTrip('me', at));
    addBundle(s.data, nikkoTrip('me', at));
    const dm = privateChats('me', at);
    s.data.chats.push(...dm.chats);
    s.data.messages.push(...dm.messages);
    s.data.stamps = oldStamps('me');
    s.data.notices = sampleNotices(at);
    s.data.invites = [
      { id: 'i-yuki', tripId: 'kyoto-spring', name: 'Yuki', role: 'traveler', status: 'waiting', createdAt: new Date(at.getTime() - 86_400_000).toISOString(), expiresAt: new Date(at.getTime() + 6 * 86_400_000).toISOString() },
    ];
    s.profile = {
      ...emptyProfile(),
      email: 'mai@example.com',
      saved: [
        { id: 'kanazawa', at: at.toISOString() },
        { id: 'coast', at: '2026-12-12T10:00:00.000Z' },
        { id: 'museum', at: '2026-12-10T10:00:00.000Z' },
      ],
      cards: [
        { id: 'c-visa', brand: 'Visa', last4: '4242', ends: '08 / 29' },
        { id: 'c-mc', brand: 'Mastercard', last4: '8210', ends: '11 / 26' },
      ],
      bank: { name: 'Kyoto Minami Bank', last4: '0917' },
      payout: 'bank',
      documents: [
        { id: 'd1', kind: 'passport', title: 'Passport', detail: 'Good until Aug 2031' },
        { id: 'd2', kind: 'insurance', title: 'Travel insurance', detail: 'PDF, 2 pages' },
      ],
    };
  });
}

/** A new account. Everything is empty. */
export function startAccount(email: string, mode: State['mode'] = 'sample', id: Id = 'me') {
  change((s) => {
    const kept = s.vault[email];
    s.mode = mode;
    if (kept && mode === 'sample') {
      Object.assign(s, kept);
      delete s.vault[email];
      return;
    }
    s.me = id;
    s.onboarded = false;
    s.clockShift = 0;
    s.data = emptyData();
    s.data.people = { [id]: { id, name: '', slot: 1, foodNeeds: [] } };
    s.profile = { ...emptyProfile(), email };
    s.outbox = [];
    s.draft = newDraft();
  });
}

export const finishOnboarding = () => change((s) => void (s.onboarded = true));

export function signOut() {
  change((s) => {
    if (s.mode === 'sample' && s.me) {
      const key = s.data.trips.some((t) => t.id === 'nikko-autumn') ? 'sample' : s.profile.email;
      s.vault[key] = { data: s.data, profile: s.profile, clockShift: s.clockShift, me: s.me, onboarded: s.onboarded };
    }
    s.me = null;
    s.mode = 'sample';
    s.onboarded = false;
    s.data = emptyData();
    s.profile = emptyProfile();
    s.outbox = [];
    s.clockShift = 0;
    s.pendingInvite = null;
    s.checkout = null;
  });
}

export function deleteAccount() {
  change((s) => {
    s.me = null;
    s.mode = 'sample';
    s.onboarded = false;
    s.data = emptyData();
    s.profile = emptyProfile();
    s.prefs = defaultPrefs();
    s.outbox = [];
    s.checkout = null;
    s.clockShift = 0;
  });
}

export function saveMe(patch: { name?: string; foodNeeds?: string[]; foodNote?: string; photo?: string | null; phone?: string; birthday?: string }) {
  change(
    (s) => {
      const p = s.me ? s.data.people[s.me] : undefined;
      if (!p) return;
      if (patch.name !== undefined) p.name = patch.name.trim();
      if (patch.foodNeeds) p.foodNeeds = patch.foodNeeds;
      if (patch.foodNote !== undefined) p.foodNote = patch.foodNote.trim();
      if (patch.photo !== undefined) s.profile.photo = patch.photo;
      if (patch.phone !== undefined) s.profile.phone = patch.phone.trim();
      if (patch.birthday !== undefined) s.profile.birthday = patch.birthday.trim();
    },
    (s) => {
      const p = s.data.people[s.me!];
      return p ? [shareMe(s), ...saveSettings(s)] : [];
    },
  );
}

/** What the groups see of me. Food needs only when I share them. */
const shareMe = (s: State) => {
  const p = s.data.people[s.me!]!;
  return upsert('profiles', { id: p.id, name: p.name, foodNeeds: s.prefs.showFood ? p.foodNeeds : [], foodNote: s.prefs.showFood ? (p.foodNote ?? null) : null });
};

export function setPrefs(fn: (p: State['prefs']) => void) {
  const before = read().prefs.showFood;
  change(
    (s) => fn(s.prefs),
    (s) => (s.me && s.data.people[s.me] && s.prefs.showFood !== before ? [shareMe(s), ...saveSettings(s)] : saveSettings(s)),
  );
}
export const setProfile = (fn: (p: State['profile']) => void) => change((s) => fn(s.profile), saveSettings);
export const setDraft = (patch: Partial<Draft>) => change((s) => void Object.assign(s.draft, patch));

/** Moves the sample clock to 09:41 on a day of the trip, so the travel day can be tried. */
export function jumpToTravelDay() {
  change((s) => {
    s.clockShift = new Date(2027, 3, 4, 9, 41).getTime() - Date.now();
    const known = new Set(s.data.expenses.map((e) => e.id));
    if (s.me) s.data.expenses.push(...onTheRoad(s.me).filter((e) => !known.has(e.id)));
    const first = s.data.stops.find((x) => x.id === 'kd2-kiyomizu');
    if (first) first.visitedAt = new Date(2027, 3, 4, 9, 28).toISOString();
  });
}
export const resetClock = () => change((s) => void (s.clockShift = 0));

// ---------------------------------------------------------------- Trips

const code = (name: string, start: string) => `${(name.toUpperCase().replace(/[^A-Z]/g, '') + 'TT').slice(0, 2)}${start.slice(5, 7)}${start.slice(8, 10)}`;

/** A code nobody can guess, without letters that look alike. The server makes another one if it is taken. */
const newCode = () => [...newId().replace(/-/g, '').slice(0, 12).matchAll(/../g)].map(([x]) => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[parseInt(x, 16) % 31]).join('');

export function createTrip(): Id {
  const id = newId();
  const { draft, me } = read();
  const picked = draft.choosing ? null : (draft.places[0] ?? null);
  const place = picked ? destinations[picked] : undefined;
  const dates = tripDays(draft.start, draft.end);
  const closes = `${addDays(localDate(now()), 21)}T14:59:00.000Z`;
  const trip: Trip = {
    id,
    code: isSample() ? code(draft.name, draft.start) : newCode(),
    name: draft.name.trim(),
    ja: place?.ja ?? seasonKanji(draft.start),
    start: draft.start,
    end: draft.end,
    budgetEach: draft.budgetEach,
    warnAt: draft.warn ? 0.8 : null,
    status: picked ? 'planned' : 'choosing',
    destinationId: picked,
    photo: place?.photo ?? 'kanazawa',
    createdBy: me!,
  };
  const days = emptyDays(id, dates, place?.name, place?.ja).map((d) => (isSample() ? d : { ...d, id: newId() }));
  const vote = draft.choosing ? destinationVote(newId(), id, draft.places, closes) : null;
  change(
    (s) => {
      s.data.trips.push(trip);
      s.data.members.push({ tripId: id, personId: me!, role: 'organizer', joinedAt: iso() });
      s.data.days.push(...days);
      if (vote) s.data.votes.push(vote);
      s.data.chats.push({ id, tripId: id, readAt: iso() });
      s.draft = newDraft();
    },
    () => [rpc('create_trip', { trip, days, vote })],
  );
  if (draft.voteDates) startVote(id, { question: `Do these dates work: ${formatShortRange(draft.start, draft.end)}?`, answers: ['Yes', 'I need other dates'], multiple: false, changesPlan: false, closesAt: closes });
  return id;
}

const seasonKanji = (d: string) => ['冬', '春', '夏', '秋'][Math.floor((Number(d.slice(5, 7)) % 12) / 3)]!;

export type JoinResult = { ok: true; tripId: Id } | { ok: false; reason: 'unknown' | 'ended' | 'slow_down' | 'offline' };

/** Sample codes: KY0403 works, OLD111 has ended. Real codes are checked on the server. */
export function findSampleTrip(input: string): JoinResult {
  const c = input.toUpperCase();
  const own = read().data.trips.find((t) => t.code === c);
  if (own) return { ok: true, tripId: own.id };
  if (c === 'KY0403') return { ok: true, tripId: 'kyoto-spring' };
  if (c === 'OLD111') return { ok: false, reason: 'ended' };
  return { ok: false, reason: 'unknown' };
}

export function joinSampleTrip() {
  change((s) => {
    if (!s.me) return;
    s.data.people = { ...friends, ...s.data.people };
    if (!s.data.trips.some((t) => t.id === 'kyoto-spring')) addBundle(s.data, kyotoTrip(s.me, new Date()));
    s.pendingInvite = null;
  });
}

const editTrip = (id: Id, fn: (t: Trip) => void) =>
  change(
    (s) => {
      const t = s.data.trips.find((x) => x.id === id);
      if (t) fn(t);
    },
    (s) => s.data.trips.filter((x) => x.id === id).map((t) => upsert('trips', { id, name: t.name, budgetEach: t.budgetEach, warnAt: t.warnAt, status: t.status, start: t.start, end: t.end })),
  );
export const renameTrip = (id: Id, name: string) => editTrip(id, (t) => void (t.name = name.trim()));
export const setBudget = (id: Id, each: Yen, warn: boolean) => editTrip(id, (t) => void ((t.budgetEach = each), (t.warnAt = warn ? 0.8 : null)));
export const finishTrip = (id: Id) => editTrip(id, (t) => void (t.status = 'done'));

export function leaveTrip(id: Id) {
  const me = read().me!;
  change(
    (s) => dropTrip(s.data, id),
    () => [rpc('leave_trip', { trip_id: id, person_id: me })],
  );
}

export const setRole = (tripId: Id, personId: Id, role: Role) =>
  change(
    (s) => {
      const m = s.data.members.find((x) => x.tripId === tripId && x.personId === personId);
      if (m) m.role = role;
    },
    () => [rpc('set_role', { trip_id: tripId, person_id: personId, new_role: role })],
  );

export function invite(tripId: Id, name: string, role: Role): Id {
  const id = newId();
  const created = iso();
  const expiresAt = new Date(now().getTime() + 7 * 86_400_000).toISOString();
  change(
    (s) => void s.data.invites.push({ id, tripId, name, role, status: 'waiting', createdAt: created, expiresAt }),
    () => [upsert('invites', { id, tripId, name, role, status: 'waiting', expiresAt })],
  );
  return id;
}

export function removePerson(tripId: Id, personId: Id) {
  change(
    (s) => {
      s.data.members = s.data.members.filter((m) => !(m.tripId === tripId && m.personId === personId));
      const votes = new Set(s.data.votes.filter((v) => v.tripId === tripId && v.status === 'open').map((v) => v.id));
      s.data.ballots = s.data.ballots.filter((b) => !(b.personId === personId && votes.has(b.voteId)));
      s.data.tickets = s.data.tickets.filter((t) => !(t.tripId === tripId && t.personId === personId && t.status === 'held'));
    },
    () => [rpc('leave_trip', { trip_id: tripId, person_id: personId })],
  );
}

/** New dates for a trip. The days keep their number, their stops and their order. False when a day with stops would fall away. */
export function setDates(id: Id, start: string, end: string): boolean {
  const { data } = read();
  const dates = tripDays(start, end);
  const days = data.days.filter((d) => d.tripId === id).sort((a, b) => a.number - b.number);
  if (days.slice(dates.length).some((d) => data.stops.some((s) => s.dayId === d.id))) return false;
  const trip = data.trips.find((t) => t.id === id)!;
  const place = trip.destinationId ? destinations[trip.destinationId] : undefined;
  const next = emptyDays(id, dates, place?.name, place?.ja).map((d, i) => (days[i] ? { ...days[i]!, date: d.date } : { ...d, id: newId() }));
  change(
    (s) => {
      s.data.days = s.data.days.filter((d) => d.tripId !== id).concat(next);
      const t = s.data.trips.find((x) => x.id === id)!;
      Object.assign(t, { start, end });
    },
    () => [rpc('set_dates', { trip_id: id, start_date: start, end_date: end, days: next.map(row) })],
  );
  return true;
}

export const cancelInvite = (id: Id) =>
  change(
    (s) => {
      const i = s.data.invites.find((x) => x.id === id);
      if (i) i.status = 'canceled';
    },
    () => [upsert('invites', { id, status: 'canceled' })],
  );

/** Sample only: an invited friend joins, and votes. */
export function friendJoins(tripId: Id, personId: Id) {
  if (!isSample()) return;
  change((s) => {
    if (!s.data.trips.some((t) => t.id === tripId) || s.data.members.some((m) => m.tripId === tripId && m.personId === personId)) return;
    const p = friends[personId];
    if (!p) return;
    s.data.people[personId] ??= p;
    s.data.members.push({ tripId, personId, role: personId === 'kenji' ? 'organizer' : 'traveler', joinedAt: iso() });
    s.data.invites.filter((i) => i.tripId === tripId && i.name === p.name).forEach((i) => void (i.status = 'used'));
    const vote = s.data.votes.find((v) => v.tripId === tripId && v.kind === 'destination' && v.status === 'open');
    const wish = { kenji: 'kanazawa', priya: 'kanazawa', elise: 'naoshima' }[personId as string];
    const option = vote?.options.find((o) => o.id === wish) ?? (wish ? vote?.options[0] : undefined);
    if (vote && option) s.data.ballots = castBallot(vote, s.data.ballots, personId, option.id);
  });
}

// ---------------------------------------------------------------- Votes

export function castVote(voteId: Id, optionId: Id) {
  const me = read().me!;
  change(
    (s) => {
      const v = s.data.votes.find((x) => x.id === voteId);
      if (v) s.data.ballots = castBallot(v, s.data.ballots, me, optionId);
    },
    () => [rpc('cast_ballot', { vote_id: voteId, option_id: optionId })],
  );
  applyVoteToPlan(voteId);
}

export function takeBackVote(voteId: Id) {
  const me = read().me!;
  change(
    (s) => void (s.data.ballots = removeBallots(s.data.ballots, voteId, me)),
    () => [remove('ballots', { voteId, personId: me })],
  );
}

export function addVoteOption(voteId: Id, destinationId: Id) {
  change(
    (s) => {
      const v = s.data.votes.find((x) => x.id === voteId);
      if (v && !v.options.some((o) => o.id === destinationId)) v.options.push({ id: destinationId, label: destinationId, destinationId });
    },
    () => [rpc('add_answer', { vote_id: voteId, option_id: destinationId })],
  );
}

function decide(s: State, v: Vote, winnerId: Id) {
  v.status = 'decided';
  v.winnerId = winnerId;
  const trip = s.data.trips.find((t) => t.id === v.tripId);
  const place = destinations[winnerId];
  if (v.kind !== 'destination' || !trip || !place) return;
  trip.status = 'planned';
  trip.destinationId = winnerId;
  trip.photo = place.photo;
  s.data.days.filter((d) => d.tripId === trip.id).forEach((d) => void ((d.area = place.name), (d.ja = place.ja)));
}

/** Closes a vote. On the sample trip Tomás votes just in time, as he does in the design. */
export function closeVote(voteId: Id): 'decided' | 'tied' | 'empty' {
  let out: 'decided' | 'tied' | 'empty' = 'empty';
  change(
    (s) => {
      const v = s.data.votes.find((x) => x.id === voteId);
      if (!v) return;
      const late = s.data.members.some((m) => m.tripId === v.tripId && m.personId === 'tomas') && !s.data.ballots.some((b) => b.voteId === voteId && b.personId === 'tomas');
      let r = result(v, s.data.ballots);
      if (s.mode === 'sample' && late && r.status === 'decided') {
        s.data.ballots = castBallot(v, s.data.ballots, 'tomas', r.winner.id);
        r = result(v, s.data.ballots);
      }
      out = r.status;
      if (r.status === 'decided') decide(s, v, r.winner.id);
      if (r.status === 'tied') v.status = 'tied';
    },
    () => [rpc('close_vote', { vote_id: voteId })],
  );
  return out;
}

export function breakTie(voteId: Id, how: 'again' | 'cheaper' | 'organizers'): Id | null {
  let winner: Id | null = null;
  change(
    (s) => {
      const v = s.data.votes.find((x) => x.id === voteId);
      if (!v) return;
      const r = result(v, s.data.ballots);
      if (r.status !== 'tied') return;
      const options = r.options;
      if (how === 'cheaper') {
        winner = [...options].sort((a, b) => (destinations[a.id]?.priceEach ?? 0) - (destinations[b.id]?.priceEach ?? 0))[0]!.id;
        decide(s, v, winner);
        return;
      }
      v.options = options.map((o) => ({ ...o }));
      v.status = 'open';
      v.closesAt = new Date(now().getTime() + 86_400_000).toISOString();
      s.data.ballots = s.data.ballots.filter((b) => b.voteId !== voteId);
    },
    () => [rpc('break_tie', { vote_id: voteId, how })],
  );
  return winner;
}

export function startVote(chatId: Id, input: { question: string; answers: string[]; multiple: boolean; changesPlan: boolean; closesAt: string; dayId?: Id }): Id {
  const id = newId();
  const vote: Vote = {
    id,
    tripId: chatId,
    kind: 'question',
    question: input.question.trim(),
    multiple: input.multiple,
    changesPlan: input.changesPlan,
    dayId: input.dayId,
    closesAt: input.closesAt,
    status: 'open',
    options: input.answers.map((label, i) => ({ id: `a${i + 1}`, label: label.trim(), startsAt: /\b([01]\d|2[0-3]):[0-5]\d\b/.exec(label)?.[0] })),
  };
  change(
    (s) => void s.data.votes.push(vote),
    () => [upsert('votes', vote)],
  );
  send(chatId, undefined, { type: 'vote', voteId: id });
  if (isSample()) friendsVote(vote);
  return id;
}

/** Sample only: the friends answer a new vote one after the other. */
function friendsVote(vote: Vote) {
  const { data, me } = read();
  const friendIds = data.members.filter((m) => m.tripId === vote.tripId && m.personId !== me && m.role !== 'guest').map((m) => m.personId);
  friendIds.forEach((personId, i) =>
    setTimeout(
      () => {
        if (!isSample()) return;
        change((s) => {
          const v = s.data.votes.find((x) => x.id === vote.id);
          if (v?.status === 'open') s.data.ballots = castBallot(v, s.data.ballots, personId, v.options[i === 2 ? 1 : 0]!.id);
        });
        applyVoteToPlan(vote.id);
      },
      1500 * (i + 1),
    ),
  );
}

/** Ends a question. With "Change the plan by itself" the winner's time goes into the day. */
export function closeQuestion(voteId: Id) {
  const { data } = read();
  const v = data.votes.find((x) => x.id === voteId);
  if (!v || v.kind !== 'question' || v.status !== 'open') return;
  const r = result(v, data.ballots);
  change(
    (s) => {
      const x = s.data.votes.find((y) => y.id === voteId)!;
      x.status = r.status === 'tied' ? 'tied' : 'decided';
      if (r.status === 'decided') x.winnerId = r.winner.id;
    },
    () => [rpc('close_vote', { vote_id: voteId })],
  );
  if (r.status !== 'decided' || !v.changesPlan || !v.dayId || !r.winner.startsAt) return;
  const next = startAt(stopsOf(v.dayId), r.winner.startsAt);
  if (next.length) saveStops(v.dayId, next);
}

/** Questions close by themselves when everyone voted. */
function applyVoteToPlan(voteId: Id) {
  const { data } = read();
  const v = data.votes.find((x) => x.id === voteId);
  if (!v || v.kind !== 'question' || v.multiple || v.status !== 'open') return;
  const people = data.members.filter((m) => m.tripId === v.tripId && m.role !== 'guest').length;
  const voters = new Set(data.ballots.filter((b) => b.voteId === voteId).map((b) => b.personId)).size;
  if (voters >= people) closeQuestion(voteId);
}

export function closeOldQuestions(tripId: Id) {
  const t = iso();
  for (const v of read().data.votes) if (v.tripId === tripId && v.kind === 'question' && v.status === 'open' && v.closesAt < t) closeQuestion(v.id);
}

// ---------------------------------------------------------------- Plan

const saveStops = (dayId: Id, stops: Stop[]) =>
  change(
    (s) => void (s.data.stops = s.data.stops.filter((x) => x.dayId !== dayId).concat(stops)),
    () => [rpc('save_day', { day_id: dayId, stops: stops.map(row) })],
  );

const stopsOf = (dayId: Id) => read().data.stops.filter((s) => s.dayId === dayId);
export const saveOrder = (dayId: Id, stops: Stop[]) => saveStops(dayId, stops);

export function addStop(dayId: Id, placeId: Id, startsAt: string, minutes: number, custom?: { title: string; detail: string }): Id {
  const spot = [...onTheWay, ...savedByGroup].find((x) => x.placeId === placeId);
  const p = places[placeId];
  const id = newId();
  const stop: Stop = {
    id,
    dayId,
    position: 0,
    placeId: p ? placeId : undefined,
    title: custom?.title ?? p?.name ?? '',
    startsAt,
    minutes,
    detail: custom?.detail ?? `${p?.ja ?? ''}, ${minutes} min${spot?.price === 'Free' ? ', free' : ''}`,
    booked: false,
    at: spot?.at ?? { x: 232, y: 266 },
  };
  saveStops(dayId, placeByTime(stopsOf(dayId), stop));
  if (p?.ticketNeeded && p.priceEach) holdTickets(id, dayId, p.priceEach);
  return id;
}

/** Everyone in the trip gets a ticket to pay. The server makes the real ones with its own price. */
function holdTickets(stopId: Id, dayId: Id, price: Yen) {
  change((s) => {
    const day = s.data.days.find((d) => d.id === dayId);
    if (!day) return;
    for (const m of s.data.members)
      if (m.tripId === day.tripId && m.role !== 'guest')
        s.data.tickets.push({ id: newId(), stopId, tripId: day.tripId, personId: m.personId, price, paidBy: null, status: 'held', freeCancelUntil: addDays(day.date, -3), code: `TMT-${newCode()}` });
  });
}

export function removeStop(id: Id): (() => void) | undefined {
  const stop = read().data.stops.find((s) => s.id === id);
  if (!stop) return;
  const before = stopsOf(stop.dayId);
  saveStops(stop.dayId, without(before, id));
  return () => saveStops(stop.dayId, before);
}

export function moveStop(id: Id, toDayId: Id, startsAt: string) {
  const stop = read().data.stops.find((s) => s.id === id);
  if (!stop) return;
  const moved = { ...stop, dayId: toDayId, startsAt };
  const from = without(stopsOf(stop.dayId), id);
  // The new day first: the server then moves the stop with its tickets, and does not delete them.
  const to = placeByTime(stopsOf(toDayId), moved);
  if (toDayId === stop.dayId) return saveStops(toDayId, to);
  change((s) => void (s.data.stops = s.data.stops.filter((x) => x.id !== id)));
  saveStops(toDayId, to);
  saveStops(stop.dayId, from);
}

export function suggestDay(dayId: Id) {
  const ids = new Map<string, string>();
  const stops = kanazawaDay(dayId).map((s) => {
    const id = isSample() ? s.id : newId();
    ids.set(s.id, id);
    return { ...s, id };
  });
  saveStops(dayId, stops);
}

/** Someone runs late: the stop moves, the group gets one message. */
export function tellLate(tripId: Id, stopId: Id, minutes: number, note: string): string {
  const stop = read().data.stops.find((s) => s.id === stopId)!;
  const { stops } = runLate(stopsOf(stop.dayId), stopId, minutes);
  saveStops(stop.dayId, stops);
  const time = toTime(toMinutes(stop.startsAt) + minutes);
  send(tripId, `I am ${minutes} min late. We moved ${stop.title.replace(/ at .*/, '').toLowerCase()} to ${time}.${note.trim() ? ` ${note.trim()}` : ''}`);
  return time;
}

export function skipStop(tripId: Id, stopId: Id) {
  const stop = read().data.stops.find((s) => s.id === stopId);
  if (!stop) return;
  const undo = removeStop(stopId);
  send(tripId, `We skip ${stop.title} today.`);
  return undo;
}

export function collectStamp(stopId: Id): Id | undefined {
  const { data, me } = read();
  const stop = data.stops.find((s) => s.id === stopId);
  const day = data.days.find((d) => d.id === stop?.dayId);
  if (!stop || !day || !me) return;
  const had = data.stamps.find((x) => x.stopId === stopId);
  if (had) return had.id;
  const p = stop.placeId ? places[stop.placeId] : undefined;
  const id = newId();
  const stamp = { id, personId: me, place: (p?.name ?? stop.title).replace(/-dera$/, '').split(' ')[0]!, kanji: p?.stamp ?? day.ja.slice(0, 2), date: day.date, ink: 'shu' as const, tripId: day.tripId, stopId, collectedAt: iso() };
  change(
    (s) => {
      s.data.stamps.unshift(stamp);
      const x = s.data.stops.find((y) => y.id === stopId);
      if (x) x.visitedAt ??= iso();
    },
    () => [upsert('stamps', stamp)],
  );
  return id;
}

// ---------------------------------------------------------------- Money

export function saveExpense(input: { id?: Id; tripId: Id; title: string; category: Category; amount: Yen; paidBy: Id; split: 'equal' | 'amount'; people: Id[]; shares?: Share[]; receipt?: string }): Id {
  const id = input.id ?? newId();
  const shares = input.split === 'equal' ? splitEqually(input.amount, input.people, input.paidBy) : (input.shares ?? []);
  if (!sharesMatch(input.amount, shares)) throw new Error('The shares do not match the total.');
  const old = read().data.expenses.find((e) => e.id === id);
  const e: Expense = {
    id,
    tripId: input.tripId,
    title: input.title.trim(),
    category: input.category,
    amount: input.amount,
    paidBy: input.paidBy,
    split: input.split,
    shares,
    at: old?.at ?? iso(),
    note: old?.note,
    receipt: input.receipt ?? old?.receipt,
  };
  change(
    (s) => void (s.data.expenses = [...s.data.expenses.filter((x) => x.id !== id), e]),
    () => [rpc('save_expense', { expense: row(e) })],
  );
  return id;
}

export function deleteExpense(id: Id): (() => void) | undefined {
  const old = read().data.expenses.find((e) => e.id === id);
  if (!old) return;
  change(
    (s) => void (s.data.expenses = s.data.expenses.filter((e) => e.id !== id)),
    () => [remove('expenses', { id })],
  );
  return () =>
    change(
      (s) => void s.data.expenses.push(old),
      () => [rpc('save_expense', { expense: row(old) })],
    );
}

export function recordPayment(p: Omit<Payment, 'id' | 'at'>, key: Id = newId()) {
  const pay: Payment = { ...p, id: key, at: iso() };
  change(
    (s) => {
      if (!s.data.payments.some((x) => x.id === key)) s.data.payments.push(pay);
    },
    () => [upsert('payments', pay)],
  );
}

/** Marks tickets as paid after the payment service said yes. One key can only count once. */
export function ticketsPaid(stopId: Id, forIds: Id[], key: Id) {
  const { data, me } = read();
  const mine = data.tickets.filter((t) => t.stopId === stopId && forIds.includes(t.personId) && t.status === 'held');
  const stop = data.stops.find((s) => s.id === stopId);
  if (!mine.length || !me || !stop) return;
  change(
    (s) => {
      for (const t of s.data.tickets) if (mine.some((x) => x.id === t.id)) Object.assign(t, { status: 'paid', paidBy: me, payKey: key });
      if (forIds.some((id) => id !== me) && !s.data.expenses.some((e) => e.id === key)) {
        const amount = mine.reduce((sum, t) => sum + t.price, 0);
        s.data.expenses.push({
          id: key,
          tripId: mine[0]!.tripId,
          title: `${stop.title.replace(/^Kyoto Railway /, '')} tickets`,
          category: 'Tickets',
          amount,
          paidBy: me,
          split: 'equal',
          shares: mine.map((t) => ({ personId: t.personId, amount: t.price })),
          at: iso(),
        });
      }
    },
    () => [rpc('pay_tickets', { stop_id: stopId, for_ids: forIds, key })],
  );
}

export const refundTicket = (ticketId: Id) =>
  change(
    (s) => {
      const t = s.data.tickets.find((x) => x.id === ticketId);
      if (!t) return;
      const e = s.data.expenses.find((x) => x.id === t.payKey);
      if (e) {
        e.amount -= t.price;
        e.shares = e.shares.filter((x) => x.personId !== t.personId);
        if (!e.shares.length) s.data.expenses = s.data.expenses.filter((x) => x.id !== e.id);
      }
      Object.assign(t, { status: 'held', paidBy: null, payKey: undefined });
    },
    () => [rpc('request_refund', { ticket_id: ticketId })],
  );

export function addCard(card: Omit<PayCard, 'id'>): Id {
  const id = newId();
  setProfile((p) => void p.cards.unshift({ id, ...card }));
  return id;
}

/** A message to support. In the sample it stays on this phone. */
export const writeSupport = (m: { about: string; text: string; email: string; phone: string | null }) =>
  change(
    () => {},
    () => [upsert('support_messages', { id: newId(), ...m })],
  );

export const setCheckout = (job: Checkout | null) => change((s) => void (s.checkout = job));

const WEEK = 7 * 86_400_000;
export const reminderKey = (tripId: Id, personId: Id) => `${tripId}:${personId}`;
export const remindedLately = (at: string | undefined) => !!at && Date.now() - new Date(at).getTime() < WEEK;

/** One friendly message, never more than once a week. */
export function remind(tripId: Id, personId: Id, text: string, online: boolean) {
  send(openChatWith(personId), text, undefined, online);
  setProfile((p) => void (p.reminded[reminderKey(tripId, personId)] = new Date().toISOString()));
}

/** Asks everyone in the trip chat. In the sample trip the friends pay after a moment. */
export function askEveryone(tripId: Id, transfers: { from: Id; to: Id; amount: Yen }[], text: string, online: boolean) {
  const { me } = read();
  send(tripId, text, undefined, online);
  if (!isSample() || !online) return;
  setTimeout(() => {
    if (!isSample()) return;
    for (const t of transfers) if (t.from !== me) recordPayment({ tripId, from: t.from, to: t.to, amount: t.amount, method: 'card', status: 'done' });
  }, 2200);
}

// ---------------------------------------------------------------- Chat

const replies = ['Sounds good', 'I am in', 'Great, thank you', 'Nice, see you there'];

export function send(chatId: Id, text?: string, card?: MessageCard, online = true): Id {
  const id = newId();
  const from = read().me!;
  const cloud = read().mode === 'cloud';
  const at = iso();
  change(
    (s) => {
      s.data.messages.push({ id, chatId, from, text, card, at, state: online && !cloud ? 'sent' : 'waiting' });
      const c = s.data.chats.find((x) => x.id === chatId);
      if (c) c.readAt = at;
    },
    () => [upsert('messages', { id, chatId, text: text ?? null, card: card ?? null })],
  );
  if (isSample() && online && text) friendReplies(chatId);
  return id;
}

/** Sample only: one friend answers after a moment, so the chat feels alive. */
function friendReplies(chatId: Id) {
  const { data, me } = read();
  const chat = data.chats.find((c) => c.id === chatId);
  const others = chat?.personId ? [chat.personId] : data.members.filter((m) => m.tripId === chatId && m.personId !== me).map((m) => m.personId);
  if (!others.length) return;
  const n = data.messages.filter((m) => m.chatId === chatId).length;
  setTimeout(() => {
    if (!isSample() || !read().data.chats.some((c) => c.id === chatId)) return;
    change((s) => void s.data.messages.push({ id: newId(), chatId, from: others[n % others.length]!, text: replies[n % replies.length], at: iso(), state: 'sent' }));
  }, 1800);
}

/** Waiting messages leave by themselves when the phone is online again. */
export const sendWaiting = () =>
  change((s) => {
    if (s.mode === 'sample') for (const m of s.data.messages) if (m.state === 'waiting') m.state = 'sent';
  });

/** Tries a message again that the server did not take. */
export const resend = (id: Id) =>
  change(
    (s) => {
      const m = s.data.messages.find((x) => x.id === id);
      if (m) m.state = s.mode === 'sample' ? 'sent' : 'waiting';
    },
    (s) => s.data.messages.filter((m) => m.id === id).map((m) => upsert('messages', { id, chatId: m.chatId, text: m.text ?? null, card: m.card ?? null })),
  );

export const markRead = (chatId: Id) =>
  change(
    (s) => {
      const c = s.data.chats.find((x) => x.id === chatId);
      if (c) c.readAt = new Date(Math.max(now().getTime(), Date.now())).toISOString();
    },
    () => [rpc('mark_read', { chat_id: chatId })],
  );

export function openChatWith(personId: Id): Id {
  const had = read().data.chats.find((c) => c.personId === personId);
  if (had) return had.id;
  const id = isSample() ? `dm-${personId}` : newId();
  change(
    (s) => void s.data.chats.push({ id, personId, readAt: iso() }),
    () => [rpc('open_direct_chat', { chat_id: id, person_id: personId })],
  );
  return id;
}

export function markNoticesRead() {
  const fresh = read().data.notices.filter((n) => !n.read);
  if (!fresh.length) return;
  change(
    (s) => s.data.notices.forEach((n) => void (n.read = true)),
    () => fresh.map((n) => upsert('notices', { id: n.id, read: true })),
  );
}
export const toggleSaved = (id: Id) =>
  setProfile((p) => {
    const i = p.saved.findIndex((x) => x.id === id);
    if (i >= 0) p.saved.splice(i, 1);
    else p.saved.unshift({ id, at: iso() });
  });
