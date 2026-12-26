import { Button } from '@/components/buttons';
import { EmptyState, Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Photo } from '@/components/trip';
import { photos } from '@/data/photos';
import { debtTo, openTrips, phase, tripView, useData, useNow } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Row, Col } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { countdown, daysBetween, formatShortRange, localDate, months } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import type { Trip } from '@/domain/types';
import { destinations } from '@/data/sample/destinations';
import { go } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 7.1 */
export default function Trips() {
  const { c } = useTheme();
  const data = useData();
  const me = useStore((s) => s.me) ?? '';
  const today = localDate(useNow());
  const trips = openTrips(data);
  const done = data.trips.filter((t) => t.status === 'done');
  const label = (t: Trip) => {
    if (t.status === 'choosing') return 'Vote open';
    const p = phase(t, today);
    if (p === 'during') return 'Now';
    if (p === 'after') return 'Settle up';
    if (t.id !== 'kyoto-spring' && data.stops.some((s) => s.dayId === data.days.find((d) => d.tripId === t.id && d.number === 1)?.id)) return 'Day 1 is ready';
    const n = daysBetween(today, t.start);
    return n > 1 ? `${n} days` : countdown(n);
  };
  const detail = (t: Trip) =>
    `${formatShortRange(t.start, t.end)}, ${t.status === 'choosing' ? 'choosing a place' : t.id === 'kyoto-spring' ? plural(data.members.filter((m) => m.tripId === t.id).length, 'person', 'people') : `in ${destinations[t.destinationId ?? '']?.name ?? 'Japan'}`}`;
  return (
    <Screen tab="plan" testID="plan" top={<TopBar title="Your trips" noBack action={{ icon: 'plus', label: 'Start a trip', onPress: () => go('/trips/new/where') }} />}>
      {!trips.length && !done.length && (
        <EmptyState icon="path" title="No trips yet" text="Start a trip with your group, or join one with a code.">
          <Button label="Start a trip" icon="plus" onPress={() => go('/trips/new/where')} />
        </EmptyState>
      )}
      {trips.map((t) => (
        <Press
          key={t.id}
          testID={`trip-${t.id}`}
          scale={0.99}
          accessibilityLabel={`${t.name}, ${detail(t)}, ${label(t)}`}
          onPress={() => go(t.status === 'choosing' ? `/trips/${t.id}/vote` : `/trips/${t.id}`)}
          style={{ gap: 8, padding: 8, borderRadius: radius.r16, backgroundColor: c.surfacePrimary }}
        >
          <Photo source={photos[t.photo]} height={120} />
          <Row gap={8} p={8}>
            <Col flex={1}>
              <T v="20B">{t.name}</T>
              <T v="14R" color="textTertiary">
                {detail(t)}
              </T>
            </Col>
            <T v="14B" color="textInfo">
              {label(t)}
            </T>
          </Row>
        </Press>
      ))}
      {done.length > 0 && (
        <Group title="Finished">
          {done.map((t) => {
            const v = tripView(data, t, me);
            const mine = v.transfers.find((x) => x.from === me);
            const owed = mine && debtTo(data, me, mine.to, t.id);
            return (
              <ListRow
                key={t.id}
                icon="suitcase-rolling"
                title={t.name}
                subtitle={`${months[Number(t.start.slice(5, 7)) - 1]!.slice(0, 3)} ${t.start.slice(0, 4)}, ${plural(v.people.length, 'person', 'people')}`}
                trailing={owed ? `${formatYen(owed.amount)} to pay` : 'Settled'}
                onPress={() => go(owed ? `/settle/${mine.to}?trip=${t.id}` : `/trips/${t.id}`)}
              />
            );
          })}
        </Group>
      )}
      <Button type="secondary" label="Join with a trip code" icon="qr-code" onPress={() => go('/join/code')} />
    </Screen>
  );
}
