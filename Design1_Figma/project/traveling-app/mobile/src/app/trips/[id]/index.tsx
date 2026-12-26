import { useLocalSearchParams } from 'expo-router';

import { SmallButton } from '@/components/buttons';
import { Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { AvatarStack, Photo, StationMarker } from '@/components/trip';
import { photos } from '@/data/photos';
import { unpaidTickets, useData, useTrip } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Icon } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { dayOfMonth, formatDate, shortMonth } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { NotFound } from '@/features/NotFound';
import { go } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 7.2 */
export default function TripOverview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const me = useStore((s) => s.me)!;
  if (!view) return <NotFound />;
  const { trip, people, days, budget } = view;
  const dayIds = days.map((d) => d.id);
  const count = (dayId: string) => data.stops.filter((s) => s.dayId === dayId).length;
  const toPay = unpaidTickets(data, trip.id, me).length;
  const tickets = data.tickets.filter((t) => t.tripId === trip.id).length;
  const stay = data.stops.find((s) => dayIds.includes(s.dayId) && s.note?.icon === 'bed');
  return (
    <Screen
      tab="plan"
      testID="trip"
      top={<TopBar title={trip.name} subtitle={`${formatDate(trip.start)} to ${formatDate(trip.end)}`} fallback="/plan" action={{ icon: 'gear', label: 'Trip settings', onPress: () => go(`/trips/${id}/settings`) }} />}
    >
      <Photo source={photos[trip.photo]} height={120} />
      <Row justify="space-between" gap={8}>
        <Press onPress={() => go(`/trips/${id}/people`)} accessibilityLabel={`${plural(people.length, 'person', 'people')}. See people`} hitSlop={6} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <AvatarStack people={people.slice(0, 5)} />
          <T v="14M">{plural(people.length, 'person', 'people')}</T>
        </Press>
        {trip.status !== 'done' && <SmallButton label="Add people" icon="user-plus" onPress={() => go(`/trips/${id}/invite`)} />}
      </Row>
      {days.length > 0 && (
        <Group title="Days">
          {days.map((d) => (
            <Press
              key={d.id}
              scale={0.99}
              accessibilityLabel={`Day ${d.number}, ${d.area}. ${d.summary}`}
              onPress={() => go(`/trips/${id}/day/${d.number}`)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
            >
              <StationMarker day={d.number} top={shortMonth(d.date)} bottom={String(dayOfMonth(d.date))} />
              <Col flex={1}>
                <Row gap={8}>
                  <T v="18B">{d.area || `Day ${d.number}`}</T>
                  <T v="14R" color="textTertiary">
                    {d.ja}
                  </T>
                </Row>
                <T v="14R" color="textTertiary">
                  {d.summary || (count(d.id) ? plural(count(d.id), 'stop') : 'Nothing planned yet')}
                </T>
              </Col>
              <Icon name="caret-right" size={16} color="iconSubtle" />
            </Press>
          ))}
        </Group>
      )}
      <Group title="For the whole trip">
        {trip.status === 'choosing' && <ListRow icon="users" title="Choose where to go" subtitle="The vote is open" onPress={() => go(`/trips/${id}/vote`)} />}
        <ListRow icon="wallet" title="Budget" subtitle={budget.budgetEach ? `${formatYen(budget.spentEach)} of ${formatYen(budget.budgetEach)} each` : 'Not set yet'} onPress={() => go(`/trips/${id}/budget`)} />
        <ListRow icon="ticket" title="Tickets" subtitle={toPay ? `${toPay} to pay by Mar 20` : tickets ? 'All paid' : 'None yet'} onPress={() => go(`/trips/${id}/tickets`)} />
        {stay && <ListRow icon="bed" title="Machiya in Gion" subtitle={`${days.length - 1} nights, check in from ${stay.startsAt}`} onPress={() => go(`/stops/${stay.id}`)} />}
        <ListRow icon="chat-circle" title="Group chat" subtitle="Talk, vote and share places" onPress={() => go(`/chats/${id}`)} />
      </Group>
    </Screen>
  );
}
