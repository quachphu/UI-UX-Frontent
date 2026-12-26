import { View } from 'react-native';

import { SmallButton } from '@/components/buttons';
import { Group, ListRow } from '@/components/rows';
import { AvatarStack, Photo, StationMarker, StationSign } from '@/components/trip';
import { photos } from '@/data/photos';
import { todos, useData, type TripView } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { countdown, dayOfMonth, formatRange, shortMonth } from '@/domain/dates';
import type { Trip } from '@/domain/types';
import { go } from '@/lib/nav';
import { plural } from '@/lib/words';

/** The days of a trip as stations on one line. */
export function DayLine({ view }: { view: TripView }) {
  const { c } = useTheme();
  const days = view.days.slice(0, 5);
  if (!days.length) return null;
  return (
    <View>
      <View style={{ position: 'absolute', left: 36, right: 36, top: 20, height: 4, borderRadius: 2, backgroundColor: c.borderSecondary }} />
      <Row justify="space-between" align="flex-start">
        {days.map((d) => (
          <Press key={d.id} accessibilityLabel={`Day ${d.number}, ${d.area}`} onPress={() => go(`/trips/${view.trip.id}/day/${d.number}`)} style={{ alignItems: 'center', gap: 4, width: 70 }}>
            <StationMarker day={d.number} top={shortMonth(d.date)} bottom={String(dayOfMonth(d.date))} />
            <T v="12M" color="textSecondary" center numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {view.trip.id === 'kyoto-spring' ? d.area : `Day ${d.number}`}
            </T>
          </Press>
        ))}
      </Row>
    </View>
  );
}

/** 4.1 and 4.10: the trip that comes next. */
export function NextTrip({ view, other, onOther, me }: { view: TripView; other?: Trip; onOther: () => void; me: string }) {
  const data = useData();
  const { trip, people } = view;
  const openPayment = useStore((s) => (s.checkout?.state === 'unknown' ? s.checkout : null));
  const list = todos(data, view, me, openPayment);
  return (
    <>
      <View>
        <Photo source={photos[trip.photo]} height={232} flat />
        <Col gap={16} p={16} style={{ marginTop: -56, paddingTop: 0 }}>
          <StationSign onPress={() => go(`/trips/${trip.id}`)} day={1} ja={trip.ja} name={trip.name} date={formatRange(trip.start, trip.end)} current={countdown(view.daysToGo)} next={other && { label: other.name, onPress: onOther }} />
          <Row justify="space-between" gap={8}>
            <Press onPress={() => go(`/trips/${trip.id}/people`)} accessibilityLabel={`${plural(people.length, 'person', 'people')}. See people`} hitSlop={6} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexShrink: 1 }}>
              <AvatarStack people={people.slice(0, 5)} />
              <T v="14M">{plural(people.length, 'person', 'people')}</T>
            </Press>
            <SmallButton label="Add people" icon="user-plus" onPress={() => go(`/trips/${trip.id}/invite`)} />
          </Row>
          <DayLine view={view} />
        </Col>
      </View>
      <Col p={16} style={{ paddingTop: 0 }}>
        <Group big title="Needs you">
          {list.map((t) => (
            <ListRow key={t.title} icon={t.icon} title={t.title} subtitle={t.detail} onPress={() => go(t.href)} />
          ))}
          {!list.length && <T color="textSecondary">Nothing right now. Enjoy the wait.</T>}
        </Group>
      </Col>
    </>
  );
}
