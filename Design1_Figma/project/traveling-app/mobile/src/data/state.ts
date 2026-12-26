import type { Appearance } from '@/design/theme';
import type { Ballot, Chat, Checkout, Day, Expense, Id, Invite, Member, Message, Notice, PayCard, Payment, Person, Role, Stamp, Stop, Ticket, Trip, Vote, Yen } from '@/domain/types';
import { friends } from './sample/people';

/** Everything the signed in person can see. The tables on the server have the same names. */
export type Data = {
  people: Record<Id, Person>;
  trips: Trip[];
  members: Member[];
  invites: Invite[];
  votes: Vote[];
  ballots: Ballot[];
  days: Day[];
  stops: Stop[];
  tickets: Ticket[];
  expenses: Expense[];
  payments: Payment[];
  chats: Chat[];
  messages: Message[];
  stamps: Stamp[];
  notices: Notice[];
};

export type Profile = {
  email: string;
  phone: string;
  birthday: string;
  photo: string | null;
  saved: { id: Id; at: string }[];
  cards: PayCard[];
  bank: { name: string; last4: string } | null;
  payout: 'bank' | 'card' | 'trip';
  documents: { id: Id; kind: 'passport' | 'insurance' | 'railpass' | 'contact' | 'other'; title: string; detail: string; uri?: string }[];
  mutedPeople: Id[];
  /** When a reminder was sent: "trip:person" to a time. */
  reminded: Record<string, string>;
};

export type Prefs = {
  appearance: Appearance;
  language: 'en' | 'ja' | 'es';
  currency: 'JPY' | 'USD' | 'EUR';
  showJapanese: boolean;
  lock: boolean;
  hideAmounts: boolean;
  showFood: boolean;
  showOnline: boolean;
  shareLocation: boolean;
  notify: { plan: boolean; votes: boolean; leave: boolean; expenses: boolean; payments: boolean; allMessages: boolean; mentions: boolean; quiet: boolean };
  offlineTrips: Id[];
  mutedTrips: Id[];
  tabletSignedIn: boolean;
  searches: string[];
};

/** A change that still has to reach the server. */
export type Op = { id: Id; at: string; tries: number } & (
  { kind: 'upsert'; table: string; row: Record<string, unknown> } | { kind: 'delete'; table: string; match: Record<string, unknown> } | { kind: 'rpc'; fn: string; args: Record<string, unknown> }
);

export type Draft = { name: string; choosing: boolean; places: Id[]; start: string; end: string; budgetEach: Yen | null; splitEqually: boolean; warn: boolean; voteDates: boolean };

export type State = {
  /** "sample" runs on this phone with invented friends. "cloud" uses a real account. */
  mode: 'sample' | 'cloud';
  me: Id | null;
  onboarded: boolean;
  pendingInvite: string | null;
  data: Data;
  profile: Profile;
  prefs: Prefs;
  draft: Draft;
  /** Sample trip only: how far the clock was moved, so the travel days can be tried. */
  clockShift: number;
  outbox: Op[];
  checkout: Checkout | null;
  /** Accounts that signed out of the sample keep their trips here. */
  vault: Record<string, Pick<State, 'data' | 'profile' | 'clockShift' | 'me' | 'onboarded'>>;
};

export const emptyData = (): Data => ({ people: {}, trips: [], members: [], invites: [], votes: [], ballots: [], days: [], stops: [], tickets: [], expenses: [], payments: [], chats: [], messages: [], stamps: [], notices: [] });
export const emptyProfile = (): Profile => ({ email: '', phone: '', birthday: '', photo: null, saved: [], cards: [], bank: null, payout: 'trip', documents: [], mutedPeople: [], reminded: {} });
export const defaultPrefs = (): Prefs => ({
  appearance: 'system',
  language: 'en',
  currency: 'JPY',
  showJapanese: true,
  lock: false,
  hideAmounts: true,
  showFood: true,
  showOnline: true,
  shareLocation: false,
  notify: { plan: true, votes: true, leave: true, expenses: true, payments: true, allMessages: false, mentions: true, quiet: true },
  offlineTrips: ['kyoto-spring'],
  mutedTrips: [],
  tabletSignedIn: true,
  searches: ['island ferry', 'gardens'],
});
export const newDraft = (): Draft => ({ name: '', choosing: true, places: ['kanazawa', 'naoshima', 'nikko'], start: '', end: '', budgetEach: 80_000, splitEqually: true, warn: true, voteDates: false });

export const initialState = (): State => ({
  mode: 'sample',
  me: null,
  onboarded: false,
  pendingInvite: null,
  data: emptyData(),
  profile: emptyProfile(),
  prefs: defaultPrefs(),
  draft: newDraft(),
  clockShift: 0,
  outbox: [],
  checkout: null,
  vault: {},
});

export const person = (data: Data, id: Id): Person => data.people[id] ?? friends[id] ?? { id, name: 'Former traveler', slot: 1, foodNeeds: [] };
export const roleOf = (data: Data, tripId: Id, personId: Id | null): Role | undefined => data.members.find((m) => m.tripId === tripId && m.personId === personId)?.role;
