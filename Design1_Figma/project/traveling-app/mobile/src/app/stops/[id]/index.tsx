import { useLocalSearchParams } from 'expo-router';

import { placeOf, useData } from '@/data/selectors';
import { NotFound } from '@/features/NotFound';
import { PhotoPlace } from '@/features/stop/PhotoPlace';
import { MapPlace } from '@/features/stop/MapPlace';

/** 7.17 to 7.42 and 8.1: one stop of the plan. A place that needs a ticket shows the buy bar. */
export default function StopScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const stop = data.stops.find((s) => s.id === id);
  const day = data.days.find((d) => d.id === stop?.dayId);
  const trip = data.trips.find((t) => t.id === day?.tripId);
  if (!stop || !day || !trip) return <NotFound />;
  const place = placeOf(stop);
  return place?.ticketNeeded && place.photo ? <PhotoPlace stop={stop} day={day} trip={trip} place={place} /> : <MapPlace stop={stop} day={day} trip={trip} place={place} />;
}
