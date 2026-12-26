import { z } from 'zod';

import type { Data, Op, State } from '../state';

/** How a change in the app becomes one request. */
export type Request =
  | { do: 'insert'; table: string; row: Record<string, unknown> }
  | { do: 'update'; table: string; row: Record<string, unknown>; match: Record<string, unknown> }
  | { do: 'delete'; table: string; match: Record<string, unknown> }
  | { do: 'rpc'; fn: string; args: Record<string, unknown> };

const special: Record<string, string> = { from: 'from_id', to: 'to_id' };
const snake = (k: string) => special[k] ?? k.replace(/[A-Z]/g, (x) => `_${x.toLowerCase()}`);
const names = (row: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(row)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [snake(k), v]),
  );

/** Columns that the app may write. The server refuses all others, so they are not sent. */
const inserts: Record<string, string[]> = {
  invites: ['id', 'trip_id', 'name', 'role', 'status', 'expires_at'],
  votes: ['id', 'trip_id', 'kind', 'question', 'options', 'multiple', 'changes_plan', 'day_id', 'closes_at', 'status'],
  stamps: ['id', 'place', 'kanji', 'date', 'ink', 'trip_id', 'stop_id', 'collected_at'],
  payments: ['id', 'trip_id', 'from_id', 'to_id', 'amount', 'method', 'status'],
  messages: ['id', 'chat_id', 'text', 'card'],
  support_messages: ['id', 'about', 'text', 'email', 'phone'],
};
const updates: Record<string, { key: string; columns: string[] }> = {
  profiles: { key: 'id', columns: ['name', 'food_needs', 'food_note'] },
  accounts: { key: 'person_id', columns: ['settings'] },
  trips: { key: 'id', columns: ['name', 'budget_each', 'warn_at', 'status'] },
  invites: { key: 'id', columns: ['status'] },
  notices: { key: 'id', columns: ['read'] },
};
const pick = (row: Record<string, unknown>, columns: string[]) => Object.fromEntries(columns.filter((c) => c in row).map((c) => [c, row[c]]));

export function toRequest(op: Op): Request {
  if (op.kind === 'rpc') return { do: 'rpc', fn: op.fn, args: op.args };
  if (op.kind === 'delete') return { do: 'delete', table: op.table, match: names(op.match) };
  const row = names(op.row);
  const add = inserts[op.table];
  // A new invite names its trip. A change to an old one only has the id.
  if (add && (op.table !== 'invites' || 'trip_id' in row)) return { do: 'insert', table: op.table, row: pick(row, add) };
  const change = updates[op.table];
  if (!change) throw new Error(`The app has no rule for the table ${op.table}.`);
  return { do: 'update', table: op.table, row: pick(row, change.columns), match: { [change.key]: row[change.key] } };
}

/** Will it work later, or never? */
export function isLasting(error: { code?: string; status?: number }): boolean {
  if (error.status === 401 || error.status === 408 || error.status === 429) return false;
  if (error.status && error.status >= 400 && error.status < 500) return true;
  return !!error.code && /^(42501|23\d{3}|22\d{3}|P0001|42883|PGRST2\d\d)$/.test(error.code);
}

const list = z.array(z.looseObject({}));
const answer = z.object({
  people: z.record(z.string(), z.looseObject({ id: z.string(), name: z.string(), slot: z.number(), foodNeeds: z.array(z.string()) })),
  settings: z.record(z.string(), z.unknown()).nullable(),
  trips: list,
  members: list,
  invites: list,
  votes: list,
  ballots: list,
  days: list,
  stops: list,
  tickets: list,
  expenses: list,
  payments: list,
  chats: list,
  messages: list,
  stamps: list,
  notices: list,
});

/** The answer of my_data(). A server that is newer or broken must not empty the app. */
export function readAnswer(value: unknown): { data: Data; settings: Partial<Settings> | null } {
  const { settings, ...data } = answer.parse(value);
  return { data: data as unknown as Data, settings: settings as Partial<Settings> | null };
}

/** What follows a person to a new phone. Cards, bank and documents stay on the phone. */
export type Settings = Pick<State['profile'], 'phone' | 'birthday' | 'saved' | 'payout' | 'mutedPeople' | 'reminded'> & { foodNeeds: string[]; foodNote: string; prefs: State['prefs'] };
export const settingsOf = (s: State): Settings => ({
  phone: s.profile.phone,
  birthday: s.profile.birthday,
  saved: s.profile.saved,
  payout: s.profile.payout,
  mutedPeople: s.profile.mutedPeople,
  reminded: s.profile.reminded,
  foodNeeds: s.data.people[s.me ?? '']?.foodNeeds ?? [],
  foodNote: s.data.people[s.me ?? '']?.foodNote ?? '',
  prefs: s.prefs,
});

/** Puts the answer into the state. Messages that did not leave the phone yet stay. */
export function merge(s: State, { data, settings }: ReturnType<typeof readAnswer>) {
  const here = new Set(data.messages.map((m) => m.id));
  const open = s.data.messages.filter((m) => m.state !== 'sent' && !here.has(m.id));
  const mine = s.me ? data.people[s.me] : undefined;
  if (settings && Object.keys(settings).length) {
    const { foodNeeds, foodNote, prefs, ...profile } = settings;
    Object.assign(s.profile, profile);
    if (prefs) s.prefs = { ...s.prefs, ...prefs, notify: { ...s.prefs.notify, ...prefs.notify }, lock: s.prefs.lock, appearance: s.prefs.appearance };
    if (mine && foodNeeds) Object.assign(mine, { foodNeeds, foodNote });
  }
  s.data = { ...data, messages: [...data.messages, ...open] };
}
