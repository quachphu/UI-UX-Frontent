import { useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { AvatarStack, StampLanding } from '@/components/trip';
import { useTrip } from '@/data/selectors';
import { Col } from '@/design/layout';
import { T } from '@/design/Text';
import { formatStampDate } from '@/domain/dates';
import { NotFound } from '@/features/NotFound';
import { openTab } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 4.13 */
export default function Finished() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  if (!view) return <NotFound />;
  const { trip, people, days } = view;
  return (
    <Screen
      top={<TopBar title={trip.name} close onBack={() => openTab('home')} />}
      bottom={
        <>
          <Button label="Go to home" onPress={() => openTab('home')} />
          <Button type="tertiary" label="See my stamp book" onPress={() => openTab('profile')} />
        </>
      }
    >
      <Col gap={24} align="center" justify="center" flex={1}>
        <StampLanding place={days[0]?.area === 'Gion' ? 'Kyoto' : (days[0]?.area ?? trip.name)} kanji={trip.ja} date={formatStampDate(trip.end)} />
        <T v="24B">Trip finished</T>
        <T center color="textSecondary">
          {plural(days.length, 'day')}, {plural(people.length, 'friend')} and everyone is even. Your plan and stamps stay here.
        </T>
        <AvatarStack people={people} />
      </Col>
    </Screen>
  );
}
