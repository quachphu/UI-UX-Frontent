import type { Person, PhotoKey } from '@/domain/types';
import { report } from '@/lib/report';
import { findSampleTrip, joinSampleTrip, type JoinResult } from './actions';
import { cloud, cloudReady } from './cloud/client';
import { refresh } from './cloud/sync';
import { friends } from './sample/people';
import { change, read } from './store';

export type TripPreview = { name: string; from: string; start: string; end: string; budgetEach: number | null; photo: PhotoKey; people: Person[] };

/** The server shows a trip only to people who are signed in. */
export const signInFirst = () => cloudReady && !read().me;
const real = () => cloudReady && read().mode === 'cloud';

type Answer = (TripPreview & { tripId: string; member: boolean; problem?: undefined }) | { problem: 'unknown' | 'ended' | 'slow_down' };
let last: { code: string; answer: Answer } | undefined;

async function ask(code: string): Promise<Answer | undefined> {
  if (last?.code === code) return last.answer;
  const { data, error } = await cloud().rpc('preview_trip', { trip_code: code });
  if (error) return void report(error);
  last = { code, answer: data as Answer };
  return last.answer;
}

/** Looks up a trip code. */
export async function findTrip(input: string): Promise<JoinResult> {
  const code = input.toUpperCase();
  if (!real()) return findSampleTrip(code);
  last = undefined;
  const a = await ask(code);
  if (!a) return { ok: false, reason: 'offline' };
  return a.problem ? { ok: false, reason: a.problem } : { ok: true, tripId: a.tripId };
}

/** What someone may see before they join: no plan, no costs, no chat. */
export async function previewTrip(code: string): Promise<TripPreview | undefined> {
  if (real()) {
    const a = await ask(code.toUpperCase());
    return a && !a.problem ? a : undefined;
  }
  return { name: 'Kyoto in spring', from: 'Kenji', start: '2027-04-03', end: '2027-04-07', budgetEach: 90_000, photo: 'kyoto', people: [friends.kenji!, friends.priya!, friends.tomas!, friends.elise!] };
}

export async function joinTrip(code: string): Promise<boolean> {
  if (!real()) {
    await new Promise((r) => setTimeout(r, 1200));
    joinSampleTrip();
    return true;
  }
  const { data, error } = await cloud().rpc('join_trip', { trip_code: code });
  if (error) report(error);
  if (error || !data) return false;
  change((s) => void (s.pendingInvite = null));
  await refresh();
  return true;
}
