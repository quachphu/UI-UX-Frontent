import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Group, LineCard, PersonRow } from '@/components/rows';
import { Qr } from '@/components/Qr';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { TicketCard } from '@/components/trip';
import { refundTicket, send } from '@/data/actions';
import { isOnline } from '@/data/network';
import { cardName } from '@/data/payments';
import { nameFor, placeOf, ticketState, useData, useNow } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { Icon } from '@/design/Icon';
import { Card, Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { formatDate, localDate } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { NotFound } from '@/features/NotFound';
import { backTo, go, swap } from '@/lib/nav';
import { shareText } from '@/lib/share';
import { plural } from '@/lib/words';

function EntryCode({ code, detail }: { code: string; detail: string }) {
  return (
    <Card>
      <Qr text={code} size={176} label="Entry code" />
      <T v="16B" center>
        Show this at the gate
      </T>
      <T v="14R" color="textSecondary" center>
        {detail}
      </T>
    </Card>
  );
}

/** 8.15 */
function TrainTicket({ stopId }: { stopId?: string }) {
  const data = useData();
  const stop = data.stops.find((s) => s.id === stopId);
  const day = data.days.find((d) => d.id === stop?.dayId);
  const trip = data.trips.find((t) => t.id === day?.tripId);
  if (!stop || !day || !trip) return <NotFound />;
  const there = /Kyoto/.test(stop.title);
  const back = `/trips/${trip.id}/tickets`;
  return (
    <Screen top={<TopBar title="Train ticket" subtitle={trip.name} fallback={back} />} bottom={<Button type="secondary" label="Back to tickets" onPress={() => backTo(back)} />}>
      <TicketCard name={there ? 'Tokyo to Kyoto' : 'Kyoto to Tokyo'} ja={there ? '東京 から 京都' : '京都 から 東京'} when={`${formatDate(day.date)} at ${stop.startsAt}`} price={formatYen(14_170)} count="1" unit="person" />
      <LineCard
        lines={[
          { label: 'Train', value: 'Shinkansen, 2 h 15 min' },
          { label: 'Car and seat', value: 'Car 7, seat 4A' },
          { label: 'Your group', value: 'Seats 4A to 4E' },
          { label: 'Paid by', value: 'You, for all 5' },
        ]}
      />
      <EntryCode code={`TOMOTABI-TRAIN-${stop.id}-7-4A`} detail="Works offline" />
    </Screen>
  );
}

/** 8.8 and 8.9, with the sheet 8.11 */
export default function TicketScreen() {
  const { id, stop: stopParam, new: fresh } = useLocalSearchParams<{ id: string; stop?: string; new?: string }>();
  const data = useData();
  const now = useNow();
  const me = useStore((s) => s.me)!;
  const cards = useStore((s) => s.profile.cards);
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  const ticket = data.tickets.find((t) => t.id === id);
  const stop = data.stops.find((s) => s.id === ticket?.stopId);
  const day = data.days.find((d) => d.id === stop?.dayId);
  const place = placeOf(stop);
  if (id === 'train') return <TrainTicket stopId={stopParam} />;
  if (!ticket || !stop || !day || !place) return <NotFound />;
  const t = ticketState(data, stop.id, me);
  const mine = ticket.personId === me && ticket.status === 'paid';
  const landed = fresh === '1';
  const back = `/trips/${ticket.tripId}/day/${day.number}`;
  const waiting = t.tickets.filter((x) => x.status !== 'paid');
  const canCancel = mine && ticket.paidBy === me && localDate(now) <= ticket.freeCancelUntil;
  const card = cards[0] ? cardName(cards[0]) : 'your card';
  return (
    <Screen
      testID="ticket"
      gap={24}
      top={
        <TopBar
          title={t.all ? 'Your tickets' : 'Your ticket'}
          close
          onBack={() => backTo(back)}
          action={{ icon: 'share-network', label: 'Share', onPress: () => void shareText(`${place.name}, ${formatDate(day.date)} from ${place.opens ?? stop.startsAt}. ${t.paid} of ${t.tickets.length} tickets are paid.`) }}
        />
      }
      bottom={
        <>
          <Button label={`Back to day ${day.number}`} onPress={() => backTo(back)} />
          {t.all ? (
            <Button type="tertiary" label="See it in the budget" onPress={() => swap(`/trips/${ticket.tripId}/budget`)} />
          ) : (
            <Button
              type="secondary"
              icon="bell"
              label={asked ? 'Reminder sent' : 'Remind the others'}
              disabled={asked}
              onPress={() => {
                setAsked(true);
                send(ticket.tripId, `Please pay for your ${place.name} ticket${place.payBy ? ` by ${formatDate(place.payBy)}` : ''}.`, undefined, isOnline());
                toast('The others got a reminder in chat');
              }}
            />
          )}
        </>
      }
      sheets={
        <Sheet open={open} onClose={() => setOpen(false)} title={`Cancel your ${place.id === 'museum' ? 'museum' : place.name} ticket?`}>
          <T v="14R" color="textSecondary">
            You get {formatYen(ticket.price)} back on {card} in 3 to 5 days. The other {plural(t.tickets.length - 1, 'ticket')} stay.
          </T>
          <Button
            type="error"
            label="Cancel my ticket"
            onPress={() => {
              refundTicket(ticket.id);
              swap(`/tickets/refund?ticket=${ticket.id}`);
            }}
          />
          <Button type="secondary" label="Keep my ticket" onPress={() => setOpen(false)} />
        </Sheet>
      }
    >
      <Col gap={4}>
        <T v="24B" accessibilityRole="header">
          {t.all ? `All ${t.tickets.length} tickets are paid` : mine ? 'Your ticket is paid' : 'The tickets are paid'}
        </T>
        <T color="textSecondary">{t.all ? 'Everyone finds their own code in the app.' : '済 means settled. You get this stamp for every ticket you pay.'}</T>
      </Col>
      <TicketCard name={place.name} ja={place.ja} when={`${formatDate(day.date)} from ${place.opens ?? stop.startsAt}`} price={formatYen(ticket.price)} stamp={{ place: day.area, kanji: '済', date: 'Paid', land: landed }} />
      {mine && <EntryCode code={`TOMOTABI-${ticket.code}`} detail="Works offline. Your name and ticket number are inside." />}
      <Group title={t.all ? undefined : `${t.paid} of ${t.tickets.length} have paid`}>
        <Card>
          {t.tickets
            .map((x) => ({ x, p: person(data, x.personId) }))
            .sort((a, b) => Number(b.x.personId === me) - Number(a.x.personId === me))
            .map(({ x, p }) => {
              const paid = x.status === 'paid';
              const detail = !paid ? 'Waiting' : x.personId === me ? (x.paidBy === me ? 'You paid' : `${person(data, x.paidBy!).name} paid`) : x.paidBy === me ? `Owes you ${formatYen(x.price)}` : 'Paid';
              return <PersonRow key={x.id} person={p} title={nameFor(p, me)} detail={detail} right={<Icon name={paid ? 'check-circle-fill' : 'clock'} size={24} color={paid ? 'iconSuccess' : 'iconSubtle'} />} />;
            })}
        </Card>
      </Group>
      {!t.all && waiting.length > 0 && mine && <Button type="tertiary" label={`Pay for the ${plural(waiting.length, 'other')}`} onPress={() => go(`/stops/${stop.id}/tickets?all=1`)} />}
      {canCancel && (
        <Row justify="center">
          <Button type="tertiary" label="Cancel my ticket" onPress={() => setOpen(true)} />
        </Row>
      )}
    </Screen>
  );
}
