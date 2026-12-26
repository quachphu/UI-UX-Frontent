import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, RoundButton, SmallButton } from '@/components/buttons';
import { Group, ListRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { toast } from '@/components/Toast';
import { Photo, StopMarker, TicketCard } from '@/components/trip';
import { toggleSaved } from '@/data/actions';
import { photos } from '@/data/photos';
import { placeOf, stopsOfDay, ticketState, useData } from '@/data/selectors';
import { roleOf } from '@/data/state';
import { useStore } from '@/data/store';
import { Icon, type IconName } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { formatDate } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { can } from '@/domain/roles';
import type { Day, Place, Stop, Trip } from '@/domain/types';
import { openLink } from '@/lib/maps';
import { go, goBack } from '@/lib/nav';
import { shareText } from '@/lib/share';
import { plural } from '@/lib/words';
import { MoveSheet, RemoveSheet } from './StopSheets';

function Fact({ icon, title, detail }: { icon: IconName; title: string; detail: string }) {
  return (
    <Row gap={8} flex={1} align="flex-start">
      <Icon name={icon} size={20} color="iconInfo" />
      <Col flex={1}>
        <T v="14B">{title}</T>
        <T v="12R" color="textTertiary">
          {detail}
        </T>
      </Col>
    </Row>
  );
}

/** 8.1: a place with a photo and a ticket to buy. */
export function PhotoPlace({ stop, day, trip, place }: { stop: Stop; day: Day; trip: Trip; place: Place }) {
  const data = useData();
  const insets = useSafeAreaInsets();
  const me = useStore((s) => s.me)!;
  const saved = useStore((s) => s.profile.saved.some((x) => x.id === place.id));
  const [moving, setMoving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const t = ticketState(data, stop.id, me);
  const count = t.tickets.length || data.members.filter((m) => m.tripId === trip.id).length;
  const price = place.priceEach!;
  const near = stopsOfDay(data, day.id).filter((s) => s.id !== stop.id && placeOf(s)?.kind === 'food');
  const mine = t.mine?.status === 'paid';
  const edit = can(roleOf(data, trip.id, me), 'editPlan') && t.paid === 0;
  const canBuy = t.tickets.length > 0;
  return (
    <Screen
      bleed
      testID="place"
      overlay={
        <Row gap={8} style={{ position: 'absolute', left: 0, right: 0, top: insets.top, padding: 16, pointerEvents: 'box-none' }}>
          <Row flex={1}>
            <RoundButton icon="caret-left" label="Back" testID="back" onPress={() => goBack(`/trips/${trip.id}/day/${day.number}`)} />
          </Row>
          <RoundButton icon="share-network" label="Share" onPress={() => void shareText(`${place.name} (${place.ja}): ${place.tagline}`)} />
          <RoundButton
            icon={saved ? 'heart-fill' : 'heart'}
            label={saved ? 'Remove from saved places' : 'Save this place'}
            onPress={() => {
              toggleSaved(place.id);
              toast(saved ? 'Removed from your saved places' : 'Saved. Only you can see it');
            }}
          />
        </Row>
      }
      bottom={
        <Row gap={16}>
          <Col flex={1}>
            <T v="18B">{formatYen(price)} each</T>
            <T v="12R" color="textTertiary">
              {t.all ? `All ${plural(count, 'ticket')} paid` : mine ? `${t.paid} of ${count} have paid` : `${formatYen(price * count)} for ${plural(count, 'person', 'people')}`}
            </T>
          </Col>
          <Button style={{ flex: 1 }} label={mine ? 'See my ticket' : canBuy ? 'Get tickets' : 'Not on sale yet'} disabled={!canBuy} onPress={() => go(mine ? `/tickets/${t.mine!.id}` : `/stops/${stop.id}/tickets`)} />
        </Row>
      }
      sheets={
        <>
          <MoveSheet key={`${stop.dayId}${stop.startsAt}`} stop={stop} trip={trip} open={moving} onClose={() => setMoving(false)} />
          <RemoveSheet stop={stop} trip={trip} open={removing} onClose={() => setRemoving(false)} />
        </>
      }
    >
      <Photo source={photos[place.photo!]} height={254 + insets.top} flat />
      <Col gap={24} p={16}>
        <Row gap={12} align="flex-start">
          <Col flex={1}>
            <T v="14B" color="textInfo">
              {place.ja}
            </T>
            <T v="24B" accessibilityRole="header">
              {place.name}
            </T>
            <T v="14R" color="textTertiary">
              {place.tagline}
            </T>
          </Col>
          <StopMarker day={day.number} stop={stop.position} />
        </Row>
        <Row gap={12} align="flex-start">
          <Fact icon="clock" title={place.facts[0]!.value} detail={place.facts[1]?.label === 'Closed' ? `Closed ${place.facts[1].value.replace('On', 'on')}` : (place.facts[1]?.value ?? '')} />
          <Fact icon="map-pin" title={`Day ${day.number}, stop ${stop.position}`} detail={`${formatDate(day.date)} at ${stop.startsAt}`} />
        </Row>
        <Group title="Why it fits your group">
          <T v="14R" color="textSecondary">
            {place.why}
          </T>
        </Group>
        <Col gap={12}>
          <T v="18B">{t.all ? 'Your tickets are ready' : mine ? 'Your ticket is ready' : 'You need a ticket'}</T>
          <TicketCard
            name={place.name}
            ja={place.ja}
            when={`${formatDate(day.date)} from ${place.opens ?? stop.startsAt}`}
            price={formatYen(price)}
            count={String(count)}
            unit="people"
            stamp={mine ? { place: 'Kyoto', kanji: '済', date: 'Paid' } : undefined}
            onPress={canBuy ? () => go(mine ? `/tickets/${t.mine!.id}` : `/stops/${stop.id}/tickets`) : undefined}
          />
          {place.officialUrl && (
            <Press onPress={() => openLink(place.officialUrl!)} accessibilityRole="link" accessibilityLabel="Open the official ticket page" style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44 }}>
              <Icon name="arrow-square-out" size={20} color="iconInfo" />
              <T v="14B" color="textInfo">
                Open the official ticket page
              </T>
            </Press>
          )}
        </Col>
        {near.length > 0 && (
          <Group title="Eat nearby">
            {near.map((s) => {
              const p = placeOf(s)!;
              return <ListRow key={s.id} icon="fork-knife" title={p.name} subtitle={p.tagline} trailing={s.leg ? `${s.leg.minutes} min` : stop.leg ? `${stop.leg.minutes} min` : undefined} onPress={() => go(`/stops/${s.id}`)} />;
            })}
          </Group>
        )}
        <Row gap={8} wrap>
          <SmallButton label="Directions" icon="navigation-arrow" onPress={() => go(`/stops/${stop.id}/directions`)} />
          {edit && <SmallButton label="Move it" icon="clock" onPress={() => setMoving(true)} />}
          {edit && <SmallButton label="Remove" icon="trash" onPress={() => setRemoving(true)} />}
        </Row>
      </Col>
    </Screen>
  );
}
