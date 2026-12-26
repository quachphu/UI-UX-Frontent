import { useState } from 'react';

import { Button, IconButton } from '@/components/buttons';
import { OfflineNote } from '@/components/OfflineNote';
import { Group, ListRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { toast } from '@/components/Toast';
import { Photo, StationSign } from '@/components/trip';
import { checkConnection, useOnline } from '@/data/network';
import { photos } from '@/data/photos';
import { openTrips, phase, useData, useMe, useNow, useTrip, type TripView } from '@/data/selectors';
import { refresh } from '@/data/cloud/sync';
import { countdown, formatRange, localDate } from '@/domain/dates';
import { Row } from '@/design/layout';
import { T } from '@/design/Text';
import { LateSheet } from '@/features/home/LateSheet';
import { NextTrip } from '@/features/home/NextTrip';
import { Today } from '@/features/home/Today';
import { go } from '@/lib/nav';
import { plural } from '@/lib/words';

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening');

/** 1.8, 4.1, 4.2, 4.6 and 4.10. What the screen shows depends on the date and the internet. */
export default function Home() {
  const data = useData();
  const me = useMe();
  const now = useNow();
  const online = useOnline();
  const trips = openTrips(data);
  const [picked, setPicked] = useState<string>();
  const trip = trips.find((t) => t.id === picked) ?? trips[0];
  const view = useTrip(trip?.id);
  const others = trips.filter((t) => t.id !== trip?.id);
  const other = others.find((t) => trips.indexOf(t) > trips.indexOf(trip!)) ?? others[0];
  const when = trip ? phase(trip, localDate(now)) : 'before';
  const day = view?.days.find((d) => d.date === localDate(now));
  const [late, setLate] = useState<{ id: string; open: boolean }>();
  const [refreshing, setRefreshing] = useState(false);
  const pull = async () => {
    setRefreshing(true);
    await checkConnection();
    await refresh();
    setRefreshing(false);
  };
  const title = !view ? `Welcome, ${me.name}` : when === 'during' && day ? `Day ${day.number} in ${day.area}` : `${greeting(now.getHours())}, ${me.name}`;
  return (
    <Screen
      bleed
      tab="home"
      testID="home"
      onRefresh={() => void pull()}
      refreshing={refreshing}
      top={
        <Row justify="space-between" style={{ paddingLeft: 16, paddingRight: 8, minHeight: 60 }}>
          <T v="24B" style={{ flex: 1 }} accessibilityRole="header">
            {title}
          </T>
          <IconButton icon="bell" label="Notifications" dot={data.notices.some((n) => !n.read)} onPress={() => go('/notifications')} />
        </Row>
      }
      sheets={view && <LateSheet key={late?.id} stopId={late?.id} tripId={view.trip.id} open={!!late?.open} onClose={() => setLate((l) => l && { ...l, open: false })} />}
    >
      {!view ? (
        <NoTrips />
      ) : !online ? (
        <Offline view={view} onRetry={() => void checkConnection().then((ok) => toast(ok ? 'You are online again' : 'Still no internet', { problem: !ok }))} />
      ) : when === 'during' && day ? (
        <Today view={view} me={me.id} onLate={(id) => setLate({ id, open: true })} />
      ) : when === 'after' ? (
        <After view={view} />
      ) : (
        <NextTrip key={view.trip.id} view={view} me={me.id} other={other} onOther={() => setPicked(other?.id)} />
      )}
    </Screen>
  );
}

const pad = { paddingHorizontal: 16, gap: 16 };

function NoTrips() {
  return (
    <Group gap={16}>
      <Row style={pad}>
        <Photo source={photos.naoshima} height={200} />
      </Row>
      <Group gap={16}>
        <T v="24B" style={{ paddingHorizontal: 16 }}>
          Where is your group going?
        </T>
        <T color="textSecondary" style={{ paddingHorizontal: 16 }}>
          Start a trip and invite people, or join one with a code from a friend.
        </T>
        <Button style={{ marginHorizontal: 16 }} label="Start a trip" icon="plus" onPress={() => go('/trips/new/where')} />
        <Button style={{ marginHorizontal: 16 }} type="secondary" label="Join with a trip code" icon="qr-code" onPress={() => go('/join/code')} />
      </Group>
      <Row style={pad}>
        <Row flex={1}>
          <Group title="Or look around first">
            <ListRow icon="compass" title="Explore places" subtitle="Gardens, coast, food and trains" onPress={() => go('/explore')} />
          </Group>
        </Row>
      </Row>
    </Group>
  );
}

function Offline({ view, onRetry }: { view: TripView; onRetry: () => void }) {
  const { trip, days } = view;
  return (
    <Row style={pad} align="flex-start">
      <Row flex={1} align="stretch" style={{ flexDirection: 'column', gap: 16 }}>
        <OfflineNote />
        <StationSign day={1} ja={trip.ja} name={trip.name} date={formatRange(trip.start, trip.end)} current={countdown(view.daysToGo)} />
        <Group title="Works without internet">
          <ListRow icon="path" title={`All ${plural(days.length, 'day')}`} subtitle="Stops, times and addresses" onPress={() => go(`/trips/${trip.id}`)} />
          <ListRow icon="ticket" title="Your tickets" subtitle="Codes open offline" onPress={() => go(`/trips/${trip.id}/tickets`)} />
          <ListRow icon="map-trifold" title={`Maps for ${plural(days.length, 'area')}`} subtitle="Saved on this phone" onPress={() => go(`/trips/${trip.id}/day/1?map=1`)} />
        </Group>
        <Group title="Needs internet">
          <ListRow icon="chat-circle" title="Chat" subtitle="Your messages wait and send later" onPress={() => go(`/chats/${trip.id}`)} />
          <ListRow icon="credit-card" title="Payments" subtitle="Nothing is charged while offline" />
        </Group>
        <Button type="secondary" label="Try again" icon="arrow-counter-clockwise" onPress={onRetry} />
      </Row>
    </Row>
  );
}

function After({ view }: { view: TripView }) {
  const { trip, transfers } = view;
  return (
    <Row style={pad} align="flex-start">
      <Row flex={1} align="stretch" style={{ flexDirection: 'column', gap: 16 }}>
        <StationSign day={1} ja={trip.ja} name={trip.name} date={formatRange(trip.start, trip.end)} current="The trip is over" />
        <Group title="One thing left">
          <ListRow
            icon="currency-jpy"
            title={transfers.length ? 'Settle up' : 'Everyone is even'}
            subtitle={transfers.length ? `${plural(transfers.length, 'payment')} and everyone is even` : 'Finish the trip and get your stamp'}
            onPress={() => go(`/trips/${trip.id}/settle`)}
          />
        </Group>
      </Row>
    </Row>
  );
}
