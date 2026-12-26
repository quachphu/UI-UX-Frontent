import { useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { StampLanding } from '@/components/trip';
import { openChatWith, send } from '@/data/actions';
import { isOnline } from '@/data/network';
import { useData, useNow } from '@/data/selectors';
import { person } from '@/data/state';
import { Col } from '@/design/layout';
import { T } from '@/design/Text';
import { formatStampDate, localDate } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { openTab, swap } from '@/lib/nav';

/** 9.8 */
export default function PaidBack() {
  const { person: to, trip: tripId, amount } = useLocalSearchParams<{ person: string; trip: string; amount: string }>();
  const data = useData();
  const today = localDate(useNow());
  const trip = data.trips.find((t) => t.id === tripId);
  const name = person(data, to).name;
  return (
    <Screen
      testID="paid-back"
      top={<TopBar title="Paid back" close onBack={() => openTab('home')} />}
      bottom={
        <>
          <Button label="Done" onPress={() => openTab('home')} />
          <Button
            type="tertiary"
            label={`Thank ${name} in chat`}
            onPress={() => {
              const chat = openChatWith(to);
              send(chat, `Thank you for paying first, ${name}!`, undefined, isOnline());
              swap(`/chats/${chat}`);
            }}
          />
        </>
      }
    >
      <Col gap={24} align="center" justify="center" flex={1}>
        <StampLanding place={trip?.name.split(' ')[0] ?? 'Even'} kanji="済" date={formatStampDate(today)} label="Paid back" />
        <Col gap={8}>
          <T v="24B" center>
            You and {name} are even
          </T>
          <T center color="textSecondary">
            {formatYen(Number(amount) || 0)} is paid back. {name} sees it in the trip now.
          </T>
        </Col>
      </Col>
    </Screen>
  );
}
