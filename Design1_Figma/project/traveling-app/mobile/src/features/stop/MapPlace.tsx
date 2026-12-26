import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/buttons';
import { MapView } from '@/components/MapView';
import { Banner, Group, LineCard, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { send } from '@/data/actions';
import { isOnline } from '@/data/network';
import { stopNote, useData } from '@/data/selectors';
import { roleOf } from '@/data/state';
import { useStore } from '@/data/store';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { can } from '@/domain/roles';
import { formatMinutes } from '@/domain/schedule';
import type { Day, Place, Stop, Trip } from '@/domain/types';
import { go } from '@/lib/nav';
import { shareText } from '@/lib/share';
import { MoveSheet, RemoveSheet } from './StopSheets';

/** Details of a stop with a small map on top. */
export function MapPlace({ stop, day, trip, place }: { stop: Stop; day: Day; trip: Trip; place?: Place }) {
  const data = useData();
  const me = useStore((s) => s.me)!;
  const [moving, setMoving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const name = place?.name ?? stop.title;
  const edit = can(roleOf(data, trip.id, me), 'editPlan') && !stop.booked && trip.status !== 'done';
  const note = stopNote(data, stop, me);
  const train = stop.booked && /shinkansen/i.test(stop.title);
  const share = () => {
    send(trip.id, `${name} is on day ${day.number}`, undefined, isOnline());
    send(trip.id, undefined, { type: 'stop', stopId: stop.id }, isOnline());
    go(`/chats/${trip.id}`);
    toast('Shared with the group');
  };
  const lines = [{ label: 'On your plan', value: `Day ${day.number}, stop ${stop.position}` }, { label: 'Starts at', value: stop.startsAt }, ...(place?.facts ?? []), { label: 'Plan for', value: formatMinutes(stop.minutes) }];
  return (
    <Screen
      bleed
      testID="stop"
      top={
        <TopBar
          title={name}
          subtitle={place?.ja}
          fallback={`/trips/${trip.id}/day/${day.number}`}
          action={{ icon: 'share-network', label: 'Share', onPress: () => void shareText(`${name}${place ? ` (${place.ja})` : ''}, day ${day.number} at ${stop.startsAt}`) }}
        />
      }
      bottom={
        <Row gap={8}>
          <Button style={{ flex: 1 }} label="Directions" icon="navigation-arrow" onPress={() => go(`/stops/${stop.id}/directions`)} />
          <Button style={{ flex: 1 }} type="secondary" label="Share in chat" icon="chat-circle" onPress={share} />
        </Row>
      }
      sheets={
        <>
          <MoveSheet key={`${stop.dayId}${stop.startsAt}`} stop={stop} trip={trip} open={moving} onClose={() => setMoving(false)} />
          <RemoveSheet stop={stop} trip={trip} open={removing} onClose={() => setRemoving(false)} />
        </>
      }
    >
      <View style={{ height: 200 }}>
        <MapView still day={day.number} stops={[stop]} focus={stop.at} />
      </View>
      <Col gap={16} p={16}>
        <Col>
          <T v="24B" accessibilityRole="header">
            {name}
          </T>
          <T v="14R" color="textTertiary">
            {place?.tagline ?? stop.detail}
          </T>
        </Col>
        <LineCard lines={lines} />
        {!place && note && <Banner kind={note.tone === 'accent' ? 'warning' : 'success'} icon={note.icon} title={note.text} detail={stop.booked ? 'This is booked, so its time stays.' : undefined} />}
        {train && trip.id === 'kyoto-spring' && <Button type="secondary" label="See the train ticket" icon="ticket" onPress={() => go(`/tickets/train?stop=${stop.id}`)} />}
        {place && (
          <Group title="Why it fits your group">
            <T v="14R" color="textSecondary">
              {place.why}
            </T>
          </Group>
        )}
        {place?.extra && (
          <Group title={place.extra.title}>
            {place.extra.rows.map((r) => (
              <ListRow key={r.title} icon={r.icon} title={r.title} subtitle={r.detail} />
            ))}
          </Group>
        )}
        {place?.warning && <Banner kind="warning" title={place.warning.title} detail={place.warning.detail} />}
        {place?.id === 'soba' && <Button type="secondary" label="Other places" onPress={() => go('/explore/results?q=food')} />}
        {edit ? (
          <Row gap={8}>
            <Button style={{ flex: 1 }} type="secondary" label="Move it" icon="clock" onPress={() => setMoving(true)} />
            <Button style={{ flex: 1 }} type="secondary" label={`Remove from day ${day.number}`} onPress={() => setRemoving(true)} />
          </Row>
        ) : (
          stop.booked && (
            <T v="14R" color="textTertiary">
              This stop is booked, so it cannot move by itself. Change the booking first.
            </T>
          )
        )}
      </Col>
    </Screen>
  );
}
