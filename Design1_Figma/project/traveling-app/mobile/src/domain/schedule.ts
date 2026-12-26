import type { Leg, Place, Stop, Time } from './types';

export const toMinutes = (t: Time) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export const toTime = (m: number): Time => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const upTo5 = (m: number) => Math.ceil(m / 5) * 5;
export const endOf = (s: Stop) => toMinutes(s.startsAt) + s.minutes;
export const inOrder = (stops: readonly Stop[]) => [...stops].sort((a, b) => a.position - b.position);
export const formatMinutes = (m: number) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`);

/** Rough travel time between two places on the drawn map, until a real map service is connected. */
export function estimateLeg(a: Stop, b: Stop): Leg {
  const walk = Math.max(2, Math.round(Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y) * 0.09));
  return walk > 20 ? { mode: 'bus', minutes: Math.round(walk / 2) + 2 } : { mode: 'walk', minutes: walk };
}

const travel = (stops: readonly Stop[]) => stops.reduce((sum, s, i) => sum + (i ? (s.leg?.minutes ?? 0) : 0), 0);
export const walkingMinutes = (stops: readonly Stop[]) => inOrder(stops).reduce((sum, s, i) => sum + (i && s.leg?.mode === 'walk' ? s.leg.minutes : 0), 0);
/** 4.5 km in an hour. */
export const walkingKm = (stops: readonly Stop[]) => Math.round(walkingMinutes(stops) * 0.75) / 10;

/**
 * Puts stops in a new order. Places that keep their neighbor keep their travel time.
 * Times move by themselves, but booked stops stay at their time.
 */
export function reorder(stops: readonly Stop[], order: readonly string[]): Stop[] {
  const before = inOrder(stops);
  // The way back takes as long as the way there.
  const between = (a: Stop, b: Stop): Leg => {
    const i = before.indexOf(a);
    const j = before.indexOf(b);
    const known = j === i + 1 ? b.leg : i === j + 1 ? a.leg : undefined;
    return known ?? estimateLeg(a, b);
  };
  const start = Math.min(...before.map((s) => toMinutes(s.startsAt)));
  const next = order.map((id) => before.find((s) => s.id === id)).filter((s): s is Stop => !!s);
  let clock = start;
  return next.map((s, i) => {
    const prev = next[i - 1];
    const wasPrev = before[before.indexOf(s) - 1];
    const leg = prev ? between(prev, s) : undefined;
    const sameSpot = before[i] === s && (!prev || wasPrev === prev);
    const earliest = i ? upTo5(clock + (leg?.minutes ?? 0)) : clock;
    const own = toMinutes(s.startsAt);
    const startsAt = s.booked || (sameSpot && own >= earliest) ? own : earliest;
    clock = startsAt + s.minutes;
    return { ...s, position: i + 1, leg, startsAt: toTime(startsAt) };
  });
}

export type Fit = { ok: true } | { ok: false; reason: 'closed' | 'overlap' | 'late'; text: string };

/** Three checks before a change is saved: is it open, does it overlap, can the group get there in time. */
export function checkFit(stop: Stop, others: readonly Stop[], place: Place | undefined, weekdayOfDay: number): Fit {
  const from = toMinutes(stop.startsAt);
  const to = from + stop.minutes;
  if (place?.closedDays?.includes(weekdayOfDay)) return { ok: false, reason: 'closed', text: `${place.name} is closed on this day.` };
  if (place?.opens && from < toMinutes(place.opens)) return { ok: false, reason: 'closed', text: `It opens at ${place.opens}.` };
  if (place?.closes && to > toMinutes(place.closes)) return { ok: false, reason: 'closed', text: `It closes at ${place.closes}, and you plan ${formatMinutes(stop.minutes)}.` };
  const rest = others.filter((o) => o.id !== stop.id);
  const hit = rest.find((o) => from < endOf(o) && to > toMinutes(o.startsAt));
  if (hit) return { ok: false, reason: 'overlap', text: `It overlaps with ${hit.title} at ${hit.startsAt}.` };
  const prev = rest.filter((o) => endOf(o) <= from).sort((a, b) => endOf(b) - endOf(a))[0];
  if (prev) {
    const need = estimateLeg(prev, stop);
    if (endOf(prev) + need.minutes > from) return { ok: false, reason: 'late', text: `You need ${need.minutes} min from ${prev.title}. ${toTime(upTo5(endOf(prev) + need.minutes))} would work.` };
  }
  const next = rest.filter((o) => toMinutes(o.startsAt) >= to).sort((a, b) => toMinutes(a.startsAt) - toMinutes(b.startsAt))[0];
  if (next) {
    const need = estimateLeg(stop, next);
    if (to + need.minutes > toMinutes(next.startsAt)) return { ok: false, reason: 'late', text: `You would reach ${next.title} after ${next.startsAt}.` };
  }
  return { ok: true };
}

/** Puts a stop in the day by its time and works out the travel times next to it. */
export function placeByTime(stops: readonly Stop[], stop: Stop): Stop[] {
  const all = [...stops.filter((s) => s.id !== stop.id), stop].sort((a, b) => toMinutes(a.startsAt) - toMinutes(b.startsAt));
  const before = inOrder(stops);
  return all.map((s, i) => {
    const prev = all[i - 1];
    const old = before.findIndex((x) => x.id === s.id);
    const kept = prev && old > 0 && before[old - 1]!.id === prev.id && s.id !== stop.id && prev.id !== stop.id;
    return { ...s, position: i + 1, leg: !prev ? undefined : kept && s.leg ? s.leg : estimateLeg(prev, s) };
  });
}

/** Takes a stop out and joins its two neighbors. */
export function without(stops: readonly Stop[], id: string): Stop[] {
  const before = inOrder(stops);
  const rest = before.filter((s) => s.id !== id);
  return rest.map((s, i) => {
    const prev = rest[i - 1];
    const kept = prev && before[before.indexOf(s) - 1] === prev;
    return { ...s, position: i + 1, leg: !prev ? undefined : kept ? s.leg : estimateLeg(prev, s) };
  });
}

/** Moves one stop later and pushes the next ones only when they would overlap. Booked stops stay. */
export function runLate(stops: readonly Stop[], stopId: string, late: number): { stops: Stop[]; missed?: Stop } {
  let push = 0;
  let clock = 0;
  let missed: Stop | undefined;
  const out = inOrder(stops).map((s) => {
    const own = toMinutes(s.startsAt);
    if (s.id === stopId) push = late;
    if (!push) return s;
    const need = s.id === stopId ? own + late : Math.max(own, upTo5(clock + (s.leg?.minutes ?? 0)));
    if (s.booked && need > own) {
      missed ??= s;
      clock = own + s.minutes;
      return s;
    }
    clock = need + s.minutes;
    return { ...s, startsAt: toTime(need) };
  });
  return { stops: out, missed };
}

/** Where the group is now and what comes next. */
export function nowAndNext(stops: readonly Stop[], time: Time): { now?: Stop; next?: Stop; later: Stop[] } {
  const all = inOrder(stops);
  const t = toMinutes(time);
  const started = all.filter((s) => toMinutes(s.startsAt) <= t);
  const now = started.at(-1);
  const coming = all.filter((s) => toMinutes(s.startsAt) > t);
  return { now, next: coming[0], later: coming.slice(1) };
}

export const leaveBy = (stop: Stop) => toTime(toMinutes(stop.startsAt) - (stop.leg?.minutes ?? 0) - 3 - ((toMinutes(stop.startsAt) - (stop.leg?.minutes ?? 0) - 3) % 5));

export type BestRoute = { order: string[]; saved: number; stops: Stop[] };

/** Shortest travel time, inside opening hours, with booked stops and the first stop in place. Days are short, so it can try every order. */
export function bestRoute(stops: readonly Stop[], places: Record<string, Place>, weekdayOfDay: number): BestRoute {
  const current = inOrder(stops);
  const free = current.filter((s, i) => i > 0 && !s.booked);
  const cost = (list: readonly Stop[]) => travel(list);
  let best: BestRoute = { order: current.map((s) => s.id), saved: 0, stops: current };
  if (free.length < 2 || free.length > 7) return best;
  const open = (list: readonly Stop[]) =>
    list.every((s, i) => {
      const p = s.placeId ? places[s.placeId] : undefined;
      const from = toMinutes(s.startsAt);
      const prev = list[i - 1];
      if (prev && endOf(prev) > from) return false;
      if (!p) return true;
      return !p.closedDays?.includes(weekdayOfDay) && (!p.opens || from >= toMinutes(p.opens)) && (!p.closes || from + s.minutes <= toMinutes(p.closes));
    });
  const base = cost(current);
  const walk = (left: Stop[], picked: Stop[]) => {
    if (!left.length) {
      const queue = [...picked];
      const order = current.map((s, i) => (i === 0 || s.booked ? s : queue.shift()!));
      const timed = reorder(
        current,
        order.map((s) => s.id),
      );
      const saved = base - cost(timed);
      // Less than 5 minutes is not worth a new plan.
      if (saved >= 5 && saved > best.saved && open(timed)) best = { order: order.map((s) => s.id), saved, stops: timed };
      return;
    }
    left.forEach((s, i) => walk([...left.slice(0, i), ...left.slice(i + 1)], [...picked, s]));
  };
  walk(free, []);
  return best;
}

/** Two stops at the same time, or a stop that starts before the group can be there. */
export function clash(stops: readonly Stop[]): Stop | undefined {
  const all = inOrder(stops);
  return all.find((s, i) => i > 0 && toMinutes(s.startsAt) < endOf(all[i - 1]!));
}

export type Slot = { startsAt: Time; after?: Stop; extra: number };

/** Free places in a day for a new stop, the ones with the least extra walking first. */
export function freeSlots(stops: readonly Stop[], stop: Stop, place: Place | undefined, weekdayOfDay: number): Slot[] {
  const all = inOrder(stops);
  if (!all.length) return [{ startsAt: place?.opens && place.opens > '10:00' ? place.opens : '10:00', extra: 0 }];
  const out: Slot[] = [];
  all.forEach((prev, i) => {
    const next = all[i + 1];
    const go = estimateLeg(prev, stop);
    const startsAt = toTime(Math.max(upTo5(endOf(prev) + go.minutes), place?.opens ? toMinutes(place.opens) : 0));
    if (toMinutes(startsAt) + stop.minutes > 23 * 60) return;
    const fits = checkFit({ ...stop, startsAt }, all, place, weekdayOfDay);
    if (fits.ok) out.push({ startsAt, after: prev, extra: Math.max(0, go.minutes + (next ? estimateLeg(stop, next).minutes - (next.leg?.minutes ?? 0) : 0)) });
  });
  // After the last stop, often dinner, comes last in the list.
  const last = all.at(-1);
  return out.sort((a, b) => Number(a.after === last) - Number(b.after === last) || a.extra - b.extra).slice(0, 3);
}

/** The first stop starts at another time. The others move only as far as they have to. */
export function startAt(stops: readonly Stop[], time: Time): Stop[] {
  const all = inOrder(stops);
  const first = all[0];
  if (!first || first.booked) return all;
  return reorder(
    all.map((s) => (s === first ? { ...s, startsAt: time } : s)),
    all.map((s) => s.id),
  );
}
