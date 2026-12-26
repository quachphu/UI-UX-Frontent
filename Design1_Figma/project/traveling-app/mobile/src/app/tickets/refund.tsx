import { useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { useData } from '@/data/selectors';
import { Icon } from '@/design/Icon';
import { Card, Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { addDays, dayOfMonth, shortMonth } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { NotFound } from '@/features/NotFound';
import { backTo } from '@/lib/nav';

/** 8.12 */
export default function Refund() {
  const { ticket: id } = useLocalSearchParams<{ ticket: string }>();
  const data = useData();
  const ticket = data.tickets.find((t) => t.id === id);
  const stop = data.stops.find((s) => s.id === ticket?.stopId);
  const day = data.days.find((d) => d.id === stop?.dayId);
  if (!ticket || !stop || !day) return <NotFound />;
  const last = addDays(day.date, -1);
  const back = `/trips/${ticket.tripId}/tickets`;
  const steps = [
    ['Ticket canceled', 'Today', true],
    ['Refund sent to your bank', 'Today', true],
    ['Money on your card', 'Within 5 days', false],
  ] as const;
  return (
    <Screen top={<TopBar title="Ticket canceled" close onBack={() => backTo(back)} />} bottom={<Button label="Back to tickets" onPress={() => backTo(back)} />}>
      <Col gap={4}>
        <T v="24B">{formatYen(ticket.price)} is on the way back</T>
        <T color="textSecondary">It arrives on your card within 5 days.</T>
      </Col>
      <Card gap={12}>
        {steps.map(([title, when, done]) => (
          <Row key={title} gap={12}>
            <Icon name={done ? 'check-circle-fill' : 'clock'} color={done ? 'iconSuccess' : 'iconSubtle'} />
            <T v="14M" style={{ flex: 1 }}>
              {title}
            </T>
            <T v="14R" color="textTertiary">
              {when}
            </T>
          </Row>
        ))}
      </Card>
      <T v="14R" color="textSecondary">
        {stop.title} is still on day {day.number} for the group. You can buy a ticket again until {shortMonth(last)} {dayOfMonth(last)}.
      </T>
    </Screen>
  );
}
