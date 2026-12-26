import { bestRoute } from '@/domain/schedule';
import { weekday } from '@/domain/dates';
import { places } from '../sample/places';
import { kyotoTrip } from '../sample/trips';

test('best route on every day of the sample trip', () => {
  const b = kyotoTrip('me', new Date());
  for (const d of b.days) {
    const stops = b.stops.filter((s) => s.dayId === d.id);
    const r = bestRoute(stops, places, weekday(d.date));
    console.log(d.number, r.saved, r.order.join(' '));
  }
});
