import type { Stop, Yen, Place } from './types';

const amount = (text: string | undefined): Yen => Number(/¥([\d,]+)/.exec(text ?? '')?.[1]?.replaceAll(',', '') ?? 0);

/** What one stop costs each person on the day: an entry fee, a ticket or a meal. */
export function costEach(stop: Stop, place: Place | undefined): Yen {
  if (place?.priceEach) return place.priceEach;
  const fact = place?.facts.find((f) => /¥[\d,]+ each/.test(f.value));
  return amount(fact?.value ?? (stop.note && / each/.test(stop.note.text) ? stop.note.text : undefined));
}
