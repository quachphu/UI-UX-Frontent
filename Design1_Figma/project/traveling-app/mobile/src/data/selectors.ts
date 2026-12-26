import { useMemo, useSyncExternalStore } from 'react';

import { daysBetween, dayOfMonth, formatDate, localDate, shortMonth } from '@/domain/dates';
import { balances, budgetState, formatYen, settle, total } from '@/domain/money';
import { inOrder } from '@/domain/schedule';
import type { Checkout, Day, Id, Person, Place, Stop, Ticket, Trip } from '@/domain/types';
import type { IconName } from '@/design/icon-paths';
import { places } from './sample/places';
import { person, roleOf, type Data } from './state';
import { now, useStore } from './store';

export const useData = () => useStore((s) => s.data);
export const useMe = (): Person => {
  const me = useStore((s) => s.me);
  const data = useData();
  return person(data, me ?? '');
};

/** The time of the app. It renews every 30 seconds. */
let stamp = Date.now();
export function useNow(): Date {
  const shift = useStore((s) => s.clockShift);
  const t = useSyncExternalStore(
    (tell) => {
      // A screen that opens later must not start with an old time.
      if (Date.now() - stamp > 1000) stamp = Date.now();
      const timer = setInterval(() => {
        stamp = Date.now();
        tell();
      }, 30_000);
      return () => clearInterval(timer);
    },
    () => stamp,
    () => stamp,
  );
  return useMemo(() => new Date(t + shift), [t, shift]);
}

export const placeOf = (stop: Stop | undefined): Place | undefined => (stop?.placeId ? places[stop.placeId] : undefined);

export type TripPhase = 'before' | 'during' | 'after' | 'done';
export function phase(trip: Trip, today = localDate(now())): TripPhase {
  if (trip.status === 'done') return 'done';
  if (today < trip.start) return 'before';
  return today > trip.end ? 'after' : 'during';
}

/** Trips that are coming or running, the first one first. */
export const openTrips = (data: Data) => data.trips.filter((t) => t.status !== 'done').sort((a, b) => a.start.localeCompare(b.start));
export const daysOf = (data: Data, tripId: Id): Day[] => data.days.filter((d) => d.tripId === tripId).sort((a, b) => a.number - b.number);
export const stopsOfDay = (data: Data, dayId: Id | undefined): Stop[] => inOrder(data.stops.filter((s) => s.dayId === dayId));

export function tripPeople(data: Data, tripId: Id, me: Id): Person[] {
  const ids = data.members.filter((m) => m.tripId === tripId).map((m) => m.personId);
  return [...ids].sort((a, b) => Number(b === me) - Number(a === me)).map((id) => person(data, id));
}

export type TripView = ReturnType<typeof tripView>;
export function tripView(data: Data, trip: Trip, me: Id) {
  const people = tripPeople(data, trip.id, me);
  const expenses = data.expenses.filter((e) => e.tripId === trip.id).sort((a, b) => b.at.localeCompare(a.at));
  const payments = data.payments.filter((p) => p.tripId === trip.id);
  const balance = balances(expenses, payments);
  // What touches me comes first.
  const transfers = settle(balance).sort((a, b) => Number(b.to === me || b.from === me) - Number(a.to === me || a.from === me));
  return {
    trip,
    people,
    role: roleOf(data, trip.id, me),
    days: daysOf(data, trip.id),
    expenses,
    payments,
    balance,
    transfers,
    spent: total(expenses),
    budget: budgetState(expenses, people.length, trip.budgetEach, trip.warnAt),
    vote: data.votes.filter((v) => v.tripId === trip.id && v.kind === 'destination').at(-1),
    daysToGo: daysBetween(localDate(now()), trip.start),
  };
}

export function useTrip(id: Id | undefined): TripView | undefined {
  const data = useData();
  const me = useStore((s) => s.me) ?? '';
  const today = localDate(useNow());
  return useMemo(() => {
    void today;
    const trip = data.trips.find((t) => t.id === id);
    return trip ? tripView(data, trip, me) : undefined;
  }, [data, id, me, today]);
}

export const nameFor = (p: Person, me: Id) => (p.id === me ? 'You' : p.name);

export const ticketsFor = (data: Data, stopId: Id) => data.tickets.filter((t) => t.stopId === stopId);
export type TicketState = { tickets: Ticket[]; mine?: Ticket; paid: number; all: boolean };
export function ticketState(data: Data, stopId: Id, me: Id): TicketState {
  const tickets = ticketsFor(data, stopId);
  const paid = tickets.filter((t) => t.status === 'paid').length;
  return { tickets, mine: tickets.find((t) => t.personId === me), paid, all: tickets.length > 0 && paid === tickets.length };
}

type Note = NonNullable<Stop['note']>;
/** The small line under a stop. Tickets change it, so it is worked out here. */
export function stopNote(data: Data, stop: Stop, me: Id): Note | undefined {
  const p = placeOf(stop);
  if (!p?.ticketNeeded || !p.priceEach) return stop.note;
  const t = ticketState(data, stop.id, me);
  if (!t.tickets.length) return stop.note;
  if (t.all) return { icon: 'ticket', text: `All ${t.tickets.length} tickets are paid`, tone: 'success' };
  if (t.mine?.status === 'paid') return { icon: 'ticket', text: `Your ticket is paid, ${t.paid} of ${t.tickets.length} have paid`, tone: 'success' };
  return { icon: 'ticket', text: `${formatYen(p.priceEach)} each, pay by ${p.payBy ? `${shortMonth(p.payBy)} ${dayOfMonth(p.payBy)}` : 'the day'}`, tone: 'accent' };
}

/** Tickets of mine that still have to be paid. */
export const unpaidTickets = (data: Data, tripId: Id, me: Id) => data.tickets.filter((t) => t.tripId === tripId && t.personId === me && t.status === 'held');

export type Todo = { icon: IconName; title: string; detail: string; href: string };
export function todos(data: Data, view: TripView, me: Id, openPayment?: Checkout | null): Todo[] {
  const { trip, vote, people } = view;
  const out: Todo[] = [];
  if (openPayment) out.push({ icon: 'wifi-slash', title: 'A payment is still open', detail: `${formatYen(openPayment.amount)}, ${openPayment.what}`, href: '/pay' });
  if (trip.status === 'choosing' && vote) {
    const voters = new Set(data.ballots.filter((b) => b.voteId === vote.id).map((b) => b.personId)).size;
    out.push({ icon: 'users', title: 'Choose where to go', detail: `${voters} of ${people.length} have voted. Closes ${shortMonth(vote.closesAt)} ${dayOfMonth(vote.closesAt.slice(0, 10))}`, href: `/trips/${trip.id}/vote` });
  }
  if (trip.id === 'kyoto-spring') out.push({ icon: 'suitcase-rolling', title: 'Get ready for Kyoto', detail: 'Tickets, offline plan, people and money', href: `/trips/${trip.id}/ready` });
  for (const t of unpaidTickets(data, trip.id, me)) {
    const stop = data.stops.find((s) => s.id === t.stopId);
    const p = placeOf(stop);
    if (stop)
      out.push({
        icon: 'ticket',
        title: `Pay for your ${p?.id === 'museum' ? 'museum' : stop.title} ticket`,
        detail: `${formatYen(t.price)}, due ${p?.payBy ? `${shortMonth(p.payBy)} ${dayOfMonth(p.payBy)}` : formatDate(trip.start)}`,
        href: `/stops/${stop.id}`,
      });
  }
  const other = openTrips(data).find((t) => t.id !== trip.id && t.status === 'choosing');
  if (other) {
    const v = data.votes.find((x) => x.tripId === other.id && x.kind === 'destination' && x.status === 'open');
    const members = data.members.filter((m) => m.tripId === other.id).length;
    const n = v ? new Set(data.ballots.filter((b) => b.voteId === v.id).map((b) => b.personId)).size : 0;
    if (v) out.push({ icon: 'users', title: `Finish choosing the ${other.name.toLowerCase()}`, detail: `${n} of ${members} have voted`, href: `/trips/${other.id}/vote` });
  }
  for (const t of view.transfers) {
    if (t.to === me) out.push({ icon: 'currency-jpy', title: `${person(data, t.from).name} owes you ${formatYen(t.amount)}`, detail: 'Send a reminder or mark it paid', href: `/trips/${trip.id}/budget` });
    if (t.from === me) out.push({ icon: 'currency-jpy', title: `You owe ${person(data, t.to).name} ${formatYen(t.amount)}`, detail: 'Pay it back in one tap', href: `/settle/${t.to}?trip=${trip.id}` });
  }
  const first = view.days[0];
  if (trip.status === 'planned' && first && trip.id !== 'kyoto-spring') {
    const has = data.stops.some((s) => s.dayId === first.id);
    out.push(
      has
        ? { icon: 'path', title: `See day 1 in ${first.area}`, detail: first.summary || 'Your first day, planned together', href: `/trips/${trip.id}/day/1` }
        : { icon: 'path', title: `Plan day 1 in ${first.area}`, detail: 'Add a stop, or let us suggest a day', href: `/trips/${trip.id}/day/1` },
    );
  }
  if (trip.id !== 'kyoto-spring') out.push({ icon: 'wallet', title: 'Budget', detail: trip.budgetEach ? `${formatYen(trip.budgetEach)} each to spend` : 'Not set yet', href: `/trips/${trip.id}/budget` });
  return out;
}

/** What I owe to a person in finished trips too. */
export function debtTo(data: Data, me: Id, personId: Id, tripId?: Id) {
  for (const trip of data.trips) {
    if (tripId && trip.id !== tripId) continue;
    const v = tripView(data, trip, me);
    const t = v.transfers.find((x) => x.from === me && x.to === personId);
    if (t) return { trip, amount: t.amount, view: v };
  }
  return undefined;
}

export function unread(data: Data, chatId: Id, me: Id): number {
  const read = data.chats.find((c) => c.id === chatId)?.readAt ?? '';
  return data.messages.filter((m) => m.chatId === chatId && m.from !== me && m.at > read).length;
}

/** Trips that two people are both in, the newest first. */
export const tripsWith = (data: Data, me: Id, personId: Id): Trip[] => data.trips.filter((t) => [me, personId].every((id) => data.members.some((m) => m.tripId === t.id && m.personId === id))).sort((a, b) => b.start.localeCompare(a.start));
