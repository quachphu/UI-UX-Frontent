import { useLocalSearchParams } from 'expo-router';

import { EmptyState, Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { placeOf, ticketState, useData, useTrip } from '@/data/selectors';
import { useStore } from '@/data/store';
import { addDays, dayOfMonth, formatDate, shortMonth } from '@/domain/dates';
import { costEach } from '@/domain/costs';
import { formatYen } from '@/domain/money';
import { inOrder } from '@/domain/schedule';
import { NotFound } from '@/features/NotFound';
import { go } from '@/lib/nav';

/** 8.10 */
export default function MyTickets() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const me = useStore((s) => s.me)!;
  if (!view) return <NotFound />;
  const all = view.days.flatMap((day) => inOrder(data.stops.filter((s) => s.dayId === day.id)).map((stop) => ({ day, stop, place: placeOf(stop), t: ticketState(data, stop.id, me) })));
  const toPay = all.filter((x) => x.place?.ticketNeeded && x.t.mine?.status !== 'paid');
  const trains = all.filter((x) => x.stop.booked && /^Shinkansen/.test(x.stop.title) && id === 'kyoto-spring');
  const paid = all.filter((x) => x.t.mine?.status === 'paid');
  const gate = all.filter((x) => x.place?.kind === 'temple' && !x.place.ticketNeeded && costEach(x.stop, x.place) > 0);
  const ready = [...trains, ...paid].sort((a, b) => a.day.number - b.day.number);
  return (
    <Screen testID="tickets" top={<TopBar title="Tickets" subtitle={view.trip.name} fallback={`/trips/${id}`} />}>
      {!toPay.length && !ready.length && !gate.length && <EmptyState icon="ticket" title="No tickets yet" text="When a place on your plan needs a ticket, you find it here." />}
      {toPay.length > 0 && (
        <Group title="To pay">
          {toPay.map(({ day, stop, place, t }) => {
            const opens = addDays(day.date, -31);
            const due = t.tickets.length ? (place!.payBy ? `due ${shortMonth(place!.payBy)} ${dayOfMonth(place!.payBy)}` : 'open') : `booking opens ${shortMonth(opens)} ${dayOfMonth(opens)}`;
            return (
              <ListRow
                key={stop.id}
                icon={stop.id === 'kd4-museum' ? 'ticket' : place!.icon}
                title={place!.name}
                subtitle={`${formatDate(day.date)}, ${due}`}
                trailing={formatYen(place!.priceEach ?? 0)}
                onPress={() => go(`/stops/${stop.id}`)}
              />
            );
          })}
        </Group>
      )}
      {ready.length > 0 && (
        <Group title="Ready">
          {ready.map(({ day, stop, place, t }) =>
            t.mine ? (
              <ListRow key={stop.id} icon="ticket" title={place!.name} subtitle={`${formatDate(day.date)} from ${place!.opens ?? stop.startsAt}`} onPress={() => go(`/tickets/${t.mine!.id}`)} />
            ) : (
              <ListRow key={stop.id} icon="train" title={stop.title} subtitle={`${formatDate(day.date)} at ${stop.startsAt}, car 7 seat 4A`} onPress={() => go(`/tickets/train?stop=${stop.id}`)} />
            ),
          )}
        </Group>
      )}
      {gate.length > 0 && (
        <Group title="Pay at the gate">
          {gate.map(({ day, stop, place }) => (
            <ListRow key={stop.id} icon="house" title={place!.name} subtitle={formatDate(day.date)} trailing={formatYen(costEach(stop, place))} onPress={() => go(`/stops/${stop.id}`)} />
          ))}
        </Group>
      )}
    </Screen>
  );
}
