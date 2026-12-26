import { useCallback, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/buttons';
import { Banner, EmptyState, Group, ListRow, PayingDots } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { TicketCard } from '@/components/trip';
import { openChatWith, recordPayment, send, setCheckout, ticketsPaid } from '@/data/actions';
import { isOnline } from '@/data/network';
import { cardEnded, cardName, gateway, type PayResult } from '@/data/payments';
import { placeOf } from '@/data/selectors';
import { person } from '@/data/state';
import { newId, read, useStore } from '@/data/store';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { dayOfMonth, formatDate, shortMonth } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import type { Checkout, PayCard } from '@/domain/types';
import { NotFound } from '@/features/NotFound';
import { report } from '@/lib/report';
import { go, openTab, swap } from '@/lib/nav';

/** Puts a paid payment into the trip and says where to go next. */
function finish(job: Checkout): string {
  const { data, me } = read();
  if (job.kind === 'settle') {
    recordPayment({ tripId: job.tripId, from: me!, to: job.to, amount: job.amount, method: job.method, status: job.method === 'bank' ? 'sent' : 'done' }, job.key);
    return `/settle/${job.to}/done?trip=${job.tripId}&amount=${job.amount}`;
  }
  const own = job.forIds.length === 1 && job.forIds[0] === me;
  ticketsPaid(job.stopId, job.forIds, job.key);
  if (own) {
    const waiting = data.tickets.some((t) => t.stopId === job.stopId && t.personId !== me && t.status === 'held');
    const stop = data.stops.find((s) => s.id === job.stopId);
    const trip = data.days.find((d) => d.id === stop?.dayId)?.tripId;
    if (waiting && trip) {
      send(trip, `My ${job.what} ticket is paid. Please pay for yours too.`, undefined, isOnline());
      send(trip, undefined, { type: 'stop', stopId: job.stopId }, isOnline());
    }
  }
  const ticket = data.tickets.find((t) => t.stopId === job.stopId && t.personId === me) ?? data.tickets.find((t) => t.stopId === job.stopId);
  return `/tickets/${ticket?.id}?new=1`;
}

type View = { is: 'working' | 'canceled' | 'sent' | 'unknown' } | { is: 'failed'; reason: string };

/** 8.13, and the ends 8.6, 8.16, 8.17 and 8.18 */
export default function Pay() {
  const job = useStore((s) => s.checkout);
  // The job leaves the store when it is over. This screen still shows how it ended.
  const last = useRef(job);
  useEffect(() => {
    if (job) last.current = job;
  }, [job]);
  const [ended, setEnded] = useState<Checkout | null>(null);
  const [view, setView] = useState<View>({ is: job?.state === 'unknown' ? 'unknown' : 'working' });
  const [busy, setBusy] = useState(false);

  const settle = useCallback((now: Checkout, result: PayResult) => {
    if (result.status === 'unknown') {
      setCheckout({ ...now, state: 'unknown' });
      return setView({ is: 'unknown' });
    }
    setEnded(now);
    setCheckout(null);
    if (result.status === 'failed') return setView({ is: 'failed', reason: result.reason });
    if (result.status === 'canceled') return setView({ is: 'canceled' });
    const next = finish(now);
    if (now.method === 'bank') return setView({ is: 'sent' });
    swap(next);
  }, []);

  const key = job?.state === 'working' ? job.key : undefined;
  useEffect(() => {
    const now = read().checkout;
    if (!key || !now) return;
    let here = true;
    const card: PayCard = now.card ?? { id: 'bank', brand: 'Bank', last4: '', ends: '12 / 99' };
    gateway
      .pay({ key: now.key, amount: now.amount, card, what: now.what })
      .catch((e): PayResult => {
        report(e);
        return { status: 'unknown' };
      })
      .then((r) => here && settle(now, r));
    return () => {
      here = false;
    };
  }, [key, settle]);

  const it = job ?? ended;
  if (!it) return <NotFound />;
  const { data, me } = read();
  const amount = formatYen(it.amount);
  const leave = () => {
    setCheckout(null);
    swap(it.from);
  };
  const again = (card: PayCard | undefined = it.card) => {
    setView({ is: 'working' });
    setCheckout({ ...it, card, key: newId(), state: 'working' });
  };

  if (view.is === 'working')
    return (
      <Screen
        testID="paying"
        bottom={
          <Button
            type="tertiary"
            label="Cancel payment"
            busy={busy}
            onPress={async () => {
              setBusy(true);
              await gateway.cancel(it.key);
              setBusy(false);
            }}
          />
        }
      >
        <EmptyState icon={it.method === 'bank' ? 'bank' : 'credit-card'} title={`Paying ${amount}`} text="Keep the app open. This takes a few seconds.">
          <PayingDots />
        </EmptyState>
      </Screen>
    );

  if (view.is === 'canceled')
    return (
      <Screen
        top={<TopBar title="Payment" close onBack={leave} />}
        bottom={
          <>
            <Button label="Pay now" onPress={() => again()} />
            <Button type="tertiary" label="Go back" onPress={leave} />
          </>
        }
      >
        <EmptyState icon="x" title="Payment canceled" text="You were not charged. Nothing changed on your trip, so you can pay later." />
      </Screen>
    );

  if (view.is === 'unknown')
    return (
      <Screen
        top={<TopBar title="Payment" close onBack={() => openTab('home')} />}
        bottom={
          <>
            <Button
              label="Check again"
              busy={busy}
              onPress={async () => {
                setBusy(true);
                const r = await gateway.check(it.key).catch((): PayResult => ({ status: 'unknown' }));
                setBusy(false);
                settle(it, r);
              }}
            />
            <Button type="tertiary" label="Get help" onPress={() => go('/help/contact')} />
          </>
        }
      >
        <EmptyState icon="wifi-slash" title="We are still checking" text="The connection dropped while you paid. Do not pay again yet. Check once more, or we write to you when we know." />
      </Screen>
    );

  if (view.is === 'sent' && it.kind === 'settle') {
    const name = person(data, it.to).name;
    return (
      <Screen
        top={<TopBar title={`Pay back ${name}`} close onBack={() => openTab('home')} />}
        bottom={
          <>
            <Button label="Done" onPress={() => openTab('home')} />
            <Button
              type="tertiary"
              label={`Tell ${name} in chat`}
              onPress={() => {
                const chat = openChatWith(it.to);
                send(chat, `Your ${amount} is on the way. It should reach you in 1 to 2 days.`, undefined, isOnline());
                swap(`/chats/${chat}`);
              }}
            />
          </>
        }
      >
        <EmptyState icon="bank" title={`Your ${amount} is on the way`} text={`It leaves your bank today and reaches ${name} in 1 to 2 days. We write to you when it lands.`} />
      </Screen>
    );
  }

  const reason = view.is === 'failed' ? view.reason : '';
  const other = read().profile.cards.find((x) => x.id !== it.card?.id && !cardEnded(x, new Date()));
  const stop = it.kind === 'tickets' ? data.stops.find((s) => s.id === it.stopId) : undefined;
  const day = data.days.find((d) => d.id === stop?.dayId);
  const place = placeOf(stop);
  const chatId = it.kind === 'tickets' ? day?.tripId : it.tripId;
  return (
    <Screen
      testID="payment-failed"
      top={<TopBar title={it.kind === 'tickets' ? 'Get tickets' : 'Payment'} close onBack={leave} />}
      bottom={
        <>
          <Button label="Try another card" onPress={() => swap(`${it.from}${it.from.includes('?') ? '&' : '?'}cards=1`)} />
          {it.kind === 'tickets' && (
            <Button
              type="tertiary"
              label="Ask someone else to pay"
              onPress={() => {
                if (!chatId) return;
                send(chatId, `My card did not work. Can someone pay ${amount} for the ${it.what} for me?`, undefined, isOnline());
                swap(`/chats/${chatId}`);
              }}
            />
          )}
        </>
      }
    >
      <Banner kind="error" title="Your card was not charged" detail={reason} />
      {place && day && stop && (
        <TicketCard
          name={place.name}
          ja={place.ja}
          when={`${formatDate(day.date)} from ${place.opens ?? stop.startsAt}`}
          price={formatYen(place.priceEach ?? 0)}
          count={String(data.tickets.filter((t) => t.stopId === stop.id).length)}
          unit="people"
        />
      )}
      <Card>
        <T v="16B">{it.kind === 'tickets' ? 'Your ticket is still on hold' : 'Nothing changed'}</T>
        <T v="14R" color="textSecondary">
          {it.kind === 'tickets'
            ? `Nothing changed on the trip. The ticket stays on day ${day?.number}${place?.payBy ? ` and is due by ${shortMonth(place.payBy)} ${dayOfMonth(place.payBy)}` : ''}.`
            : `${person(data, it.to).name} did not get anything yet. You can try again now.`}
        </T>
      </Card>
      <Group title="What you can do">
        {other && me && <ListRow icon="credit-card" title={`Use ${cardName(other)}`} subtitle="Pay again with this card" onPress={() => again(other)} />}
        <ListRow icon="plus" title="Add a new card" subtitle="Takes about a minute" onPress={() => go('/cards/new')} />
        <ListRow icon="question" title="Read about failed payments" subtitle="Help" onPress={() => go('/help/payments')} />
      </Group>
    </Screen>
  );
}
