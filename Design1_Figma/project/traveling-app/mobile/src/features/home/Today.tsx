import { Button } from '@/components/buttons';
import { Group, ListRow } from '@/components/rows';
import { StopMarker } from '@/components/trip';
import { resetClock } from '@/data/actions';
import { placeOf, stopNote, stopsOfDay, useData, useNow, type TripView } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Card, Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { costEach } from '@/domain/costs';
import { formatDate, localDate, localTime } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { leaveBy, nowAndNext, toMinutes } from '@/domain/schedule';
import { go } from '@/lib/nav';

/** 4.2: a day during the trip. */
export function Today({ view, me, onLate }: { view: TripView; me: string; onLate: (stopId: string) => void }) {
  const data = useData();
  const clock = useNow();
  const shifted = useStore((s) => s.clockShift !== 0 && s.mode === 'sample');
  const day = view.days.find((d) => d.date === localDate(clock));
  if (!day) return null;
  const stops = stopsOfDay(data, day.id);
  const { now, next, later } = nowAndNext(stops, localTime(clock));
  const seen = stops.filter((s) => s.visitedAt || toMinutes(s.startsAt) + s.minutes <= toMinutes(localTime(clock)));
  const sum = (list: typeof stops) => list.reduce((n, s) => n + costEach(s, placeOf(s)), 0);
  const toStamp = stops.find((s) => s.visitedAt && s.placeId && !data.stamps.some((x) => x.stopId === s.id));
  const index = view.days.indexOf(day);
  return (
    <Col gap={16} p={16} style={{ paddingTop: 0 }}>
      <Card gap={16}>
        {now && (
          <Row gap={12}>
            <StopMarker day={day.number} stop={now.position} />
            <Col flex={1}>
              <T v="14M" color="textTertiary">
                You are at
              </T>
              <T v="20B">{now.title}</T>
            </Col>
          </Row>
        )}
        {next ? (
          <>
            <Row gap={12} align="flex-start">
              <StopMarker day={day.number} stop={next.position} />
              <Col flex={1}>
                <T v="14M" color="textTertiary">
                  Next, {next.startsAt}
                </T>
                <T v="20B">{next.title}</T>
                {next.leg && (
                  <T v="14R" color="textSecondary">
                    Leave by {leaveBy(next)}, {next.leg.mode} {next.leg.minutes} min
                  </T>
                )}
              </Col>
            </Row>
            <Row gap={8}>
              <Button style={{ flex: 1 }} label="Directions" icon="navigation-arrow" onPress={() => go(`/stops/${next.id}/directions`)} />
              <Button style={{ flex: 1 }} type="secondary" label="Running late" icon="clock" onPress={() => onLate(next.id)} />
            </Row>
          </>
        ) : (
          <T color="textSecondary">{stops.length ? 'That was the last stop today. Sleep well.' : 'Nothing is planned today.'}</T>
        )}
      </Card>
      {later.length > 0 && (
        <Group title="Later today">
          {later.map((s) => (
            <ListRow
              key={s.id}
              icon={placeOf(s)?.kind === 'food' ? 'fork-knife' : 'ticket'}
              title={s.title}
              subtitle={stopNote(data, s, me)?.text ?? placeOf(s)?.facts[0]?.value ?? s.detail}
              trailing={s.startsAt}
              onPress={() => go(`/stops/${s.id}`)}
            />
          ))}
        </Group>
      )}
      <Group title="Today so far">
        <ListRow icon="wallet" title={`${formatYen(sum(seen))} each spent`} subtitle={`You planned ${formatYen(sum(stops))} each`} onPress={() => go(`/trips/${view.trip.id}/budget`)} />
        {toStamp && <ListRow icon="camera" title="Collect your stamp" subtitle={`You visited ${toStamp.title}`} onPress={() => go(`/stops/${toStamp.id}/stamp`)} />}
      </Group>
      <Group title="Rest of the trip">
        {view.days[index + 1] && <ListRow icon="path" title={`Day ${index + 2} in ${view.days[index + 1]!.area}`} subtitle={formatDate(view.days[index + 1]!.date)} onPress={() => go(`/trips/${view.trip.id}/day/${index + 2}`)} />}
        <ListRow icon="path" title="The last day" subtitle="Settle up and finish the trip" onPress={() => go(`/trips/${view.trip.id}/settle`)} />
      </Group>
      {shifted && <Button type="tertiary" label="Sample trip: go back to the real date" onPress={resetClock} />}
    </Col>
  );
}
