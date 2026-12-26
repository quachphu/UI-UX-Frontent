import { useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { AvatarStack, StampLanding } from '@/components/trip';
import { collectStamp } from '@/data/actions';
import { placeOf, tripPeople, useData } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Col } from '@/design/layout';
import { T } from '@/design/Text';
import { formatStampDate } from '@/domain/dates';
import { NotFound } from '@/features/NotFound';
import { openTab } from '@/lib/nav';

/** 4.8 */
export default function NewStamp() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const me = useStore((s) => s.me)!;
  const stop = data.stops.find((s) => s.id === id);
  const day = data.days.find((d) => d.id === stop?.dayId);
  if (!stop || !day) return <NotFound />;
  const place = placeOf(stop);
  const first = !data.stamps.some((s) => s.tripId === day.tripId && s.stopId !== id);
  return (
    <Screen
      top={<TopBar title="New stamp" close />}
      bottom={
        <>
          <Button
            label="Add to my stamp book"
            onPress={() => {
              collectStamp(stop.id);
              openTab('profile');
              toast('Your stamp is in the book');
            }}
          />
          <Button type="tertiary" label="Back to today" onPress={() => openTab('home')} />
        </>
      }
    >
      <Col gap={24} align="center" justify="center" flex={1}>
        <StampLanding place={(place?.name ?? stop.title).split(/[ -]/)[0]!} kanji={place?.stamp ?? day.ja.slice(0, 2)} date={formatStampDate(day.date)} />
        <T v="24B" center>
          {place?.name ?? stop.title}, visited
        </T>
        <T center color="textSecondary">
          {first ? 'Your first stamp on this trip. ' : ''}Collect one at every place your group visits together.
        </T>
        <AvatarStack people={tripPeople(data, day.tripId, me)} />
      </Col>
    </Screen>
  );
}
