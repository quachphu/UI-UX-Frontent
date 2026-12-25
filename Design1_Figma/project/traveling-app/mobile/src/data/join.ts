import { findSampleTrip, type JoinResult } from './actions';

/** Looks up a trip code. */
export async function findTrip(code: string): Promise<JoinResult> {
  return findSampleTrip(code);
}
import { friends } from './sample/people';
import { joinSampleTrip } from './actions';
import type { Person, PhotoKey } from '@/domain/types';

export type TripPreview = { name: string; from: string; start: string; end: string; budgetEach: number | null; photo: PhotoKey; people: Person[] };

/** What someone may see before they join: no plan, no costs, no chat. */
export async function previewTrip(_code: string): Promise<TripPreview | undefined> {
  return { name: 'Kyoto in spring', from: 'Kenji', start: '2027-04-03', end: '2027-04-07', budgetEach: 90_000, photo: 'kyoto', people: [friends.kenji!, friends.priya!, friends.tomas!, friends.elise!] };
}

export async function joinTrip(_code: string): Promise<boolean> {
  await new Promise((r) => setTimeout(r, 1200));
  joinSampleTrip();
  return true;
}
