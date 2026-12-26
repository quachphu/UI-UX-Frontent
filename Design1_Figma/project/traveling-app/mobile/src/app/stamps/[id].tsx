import { useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/buttons';
import { LineCard } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { AvatarStack, Stamp } from '@/components/trip';
import { placeOf, tripPeople, useData } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Col } from '@/design/layout';
import { T } from '@/design/Text';
import { formatDate, formatStampDate, localDate, localTime } from '@/domain/dates';
import { NotFound } from '@/features/NotFound';
import { go } from '@/lib/nav';
import { shareText } from '@/lib/share';

/** 12.13 */
export default function StampScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const me = useStore((s) => s.me)!;
  const stamp = data.stamps.find((s) => s.id === id);
  if (!stamp) return <NotFound />;
  const stop = data.stops.find((s) => s.id === stamp.stopId);
  const day = data.days.find((d) => d.id === stop?.dayId);
  const trip = data.trips.find((t) => t.id === stamp.tripId);
  const place = placeOf(stop);
  const days = new Set(data.days.filter((d) => d.tripId === trip?.id).map((d) => d.id));
  const all = data.stops.filter((s) => days.has(s.dayId)).length;
  const mine = trip ? data.stamps.filter((s) => s.tripId === trip.id).sort((a, b) => (a.collectedAt ?? '').localeCompare(b.collectedAt ?? '')) : [];
  const at = stamp.collectedAt ? new Date(stamp.collectedAt) : undefined;
  const date = stamp.date.length > 4 ? formatStampDate(stamp.date) : stamp.date;
  const lines = [
    { label: 'Collected', value: at ? `${formatDate(localDate(at))}, ${at.getFullYear()} at ${localTime(at)}` : `In ${stamp.date}` },
    ...(trip
      ? [
          { label: 'Trip', value: `${trip.name}${day ? `, day ${day.number}` : ''}` },
          { label: 'Stamp', value: `${mine.indexOf(stamp) + 1} of ${all} on this trip` },
        ]
      : [{ label: 'Trip', value: 'Before Tomotabi' }]),
  ];
  return (
    <Screen
      testID="stamp"
      top={<TopBar title="Stamp" fallback="/profile" action={{ icon: 'share-network', label: 'Share', onPress: () => void shareText(`I collected the stamp of ${place?.name ?? stamp.place} (${stamp.kanji}), ${date}.`) }} />}
    >
      <Col gap={24} align="center" style={{ paddingVertical: 24 }}>
        <Stamp size={192} place={stamp.place} kanji={stamp.kanji} date={date} ink={stamp.ink} />
        <T v="24B" center>
          {place?.name ?? stamp.place}
        </T>
        {trip && <AvatarStack people={tripPeople(data, trip.id, me)} />}
      </Col>
      <LineCard lines={lines} />
      {day && trip && <Button type="secondary" icon="path" label={`See day ${day.number} again`} onPress={() => go(`/trips/${trip.id}/day/${day.number}`)} />}
    </Screen>
  );
}
