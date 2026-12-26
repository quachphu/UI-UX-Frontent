import type { Destination, Place, Yen } from './types';

export type Filters = { budget: Yen | null; minutes: number | null; likes: string[]; rain: boolean };
export const noFilters: Filters = { budget: null, minutes: null, likes: [], rain: false };

const clean = (t: string) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
/** "gardens" also finds "garden". */
const words = (q: string) =>
  clean(q)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w && !['town', 'towns', 'in', 'the', 'of'].includes(w))
    .map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));

const matches = (text: string, q: string) => {
  const t = clean(text);
  return words(q).every((w) => t.includes(w));
};

const destinationText = (d: Destination) => [d.name, d.ja, d.region, d.short, d.line, d.about, ...d.tags, ...d.sights.flatMap((s) => [s.title, s.detail])].join(' ');

export const passes = (d: Destination, f: Filters) => (!f.budget || d.priceEach <= f.budget) && (!f.minutes || d.minutesFromTokyo <= f.minutes) && f.likes.every((l) => d.tags.includes(l)) && (!f.rain || d.rain);

export function searchDestinations(list: readonly Destination[], query: string, f: Filters) {
  const found = list.filter((d) => matches(destinationText(d), query));
  const fits = found.filter((d) => passes(d, f));
  /** The cheapest match that only the budget leaves out. */
  const over = f.budget ? found.filter((d) => !passes(d, f) && passes(d, { ...f, budget: null })).sort((a, b) => a.priceEach - b.priceEach)[0] : undefined;
  return { fits, over };
}

export const searchPlaces = (list: readonly Place[], query: string) => (words(query).length ? list.filter((p) => matches([p.name, p.ja, p.tagline, p.kind === 'food' ? 'food' : '', p.icon === 'train' ? 'train' : ''].join(' '), query)) : []);
