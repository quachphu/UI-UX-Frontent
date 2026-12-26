import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/buttons';
import { Choice } from '@/components/forms';
import { Group, Line } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { Avatar, TicketCard } from '@/components/trip';
import { setCheckout } from '@/data/actions';
import { cardName } from '@/data/payments';
import { nameFor, placeOf, ticketState, useData } from '@/data/selectors';
import { person } from '@/data/state';
import { newId, useStore } from '@/data/store';
import { Icon } from '@/design/Icon';
import { Card, Col } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { dayOfMonth, formatDate, shortMonth } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { ConfirmSheet, usePayCard } from '@/features/pay/PayWith';
import { NotFound } from '@/features/NotFound';
import { goBack, swap } from '@/lib/nav';
import { joinNames, plural } from '@/lib/words';

/** 8.2 and 8.3, with the sheets 8.4, 8.7 and 8.14 */
export default function GetTickets() {
  const { c } = useTheme();
  const { id, all: startAll, cards } = useLocalSearchParams<{ id: string; all?: string; cards?: string }>();
  const data = useData();
  const me = useStore((s) => s.me)!;
  const pay = usePayCard(cards === '1');
  const [forAll, setForAll] = useState(startAll === '1');
  const [out, setOut] = useState<string[]>([]);
  const [confirm, setConfirm] = useState(false);
  const stop = data.stops.find((s) => s.id === id);
  const day = data.days.find((d) => d.id === stop?.dayId);
  const place = placeOf(stop);
  const t = ticketState(data, id, me);
  const mineOpen = t.mine?.status === 'held';
  const open = t.tickets.filter((x) => x.status === 'held');
  if (!stop || !day || !place || !t.tickets.length || !open.length) return <NotFound />;
  const group = forAll || !mineOpen;
  const going = open.filter((x) => !out.includes(x.personId));
  const buying = group ? going : [t.mine!];
  const total = buying.reduce((sum, x) => sum + x.price, 0);
  const price = open[0]!.price;
  const others = buying.filter((x) => x.personId !== me);
  const everyone = open.length === t.tickets.length;
  const cancelDay = `${shortMonth(open[0]!.freeCancelUntil)} ${dayOfMonth(open[0]!.freeCancelUntil)}`;
  const start = () => {
    setConfirm(false);
    setCheckout({ kind: 'tickets', key: newId(), amount: total, what: place.name, method: 'card', card: pay.card, from: `/stops/${id}/tickets${group ? '?all=1' : ''}`, state: 'working', stopId: id, forIds: buying.map((x) => x.personId) });
    swap('/pay');
  };
  return (
    <Screen
      testID="get-tickets"
      gap={24}
      top={<TopBar title="Get tickets" close fallback={`/stops/${id}`} />}
      bottom={
        <>
          <Button label={`Pay ${formatYen(total)}`} disabled={!total} onPress={() => (pay.card ? setConfirm(true) : pay.choose())} />
          <Button
            type="tertiary"
            label="Decide later"
            onPress={() => {
              goBack(`/stops/${id}`);
              toast(`Your ticket stays on hold${place.payBy ? ` until ${shortMonth(place.payBy)} ${dayOfMonth(place.payBy)}` : ''}`);
            }}
          />
          <T v="12R" color="textTertiary" center>
            We only charge your card when you tap Pay.
          </T>
        </>
      }
      sheets={
        <>
          {pay.sheet}
          <ConfirmSheet
            open={confirm}
            onClose={() => setConfirm(false)}
            title={`Pay ${formatYen(total)}?`}
            total={total}
            lines={[
              { label: place.name, value: plural(buying.length, 'ticket') },
              { label: 'Date', value: `${formatDate(day.date)}, ${day.date.slice(0, 4)}` },
              { label: 'Card', value: pay.card ? cardName(pay.card) : '' },
            ]}
            note={group && others.length ? `We add ${formatYen(price)} each for ${joinNames(others.map((x) => person(data, x.personId).name))} to your budget.` : `You can cancel for free until ${cancelDay}.`}
            onPay={start}
          />
        </>
      }
    >
      <TicketCard name={place.name} ja={place.ja} when={`${formatDate(day.date)} from ${place.opens ?? stop.startsAt}`} price={formatYen(price)} count={String(t.tickets.length)} unit={t.tickets.length === 1 ? 'person' : 'people'} />
      <Col gap={12}>
        <T v="18B">Who is going?</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -16 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', gap: 12, paddingHorizontal: 24 }}>
          {t.tickets.map((x) => {
            const p = person(data, x.personId);
            const paid = x.status === 'paid';
            const on = paid || !out.includes(x.personId);
            const name = nameFor(p, me);
            return (
              <Press
                key={x.id}
                disabled={paid || x.personId === me}
                accessibilityRole="checkbox"
                accessibilityLabel={`${name}${paid ? ', has paid' : ''}`}
                accessibilityState={{ checked: on }}
                onPress={() => setOut(on ? [...out, x.personId] : out.filter((o) => o !== x.personId))}
                style={{ alignItems: 'center', gap: 4, minWidth: 48, opacity: on ? 1 : 0.5 }}
              >
                <View>
                  <Avatar person={p} />
                  {on && (
                    <View
                      style={{
                        position: 'absolute',
                        right: -4,
                        bottom: -4,
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        borderWidth: 2,
                        borderColor: c.surfaceCanvas,
                        backgroundColor: paid ? c.surfaceSuccess : c.actionPrimary,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name="check" size={12} color="iconOnAction" />
                    </View>
                  )}
                </View>
                <T v="12M">{name}</T>
                {paid && (
                  <T v="12R" color="textSuccess">
                    Paid
                  </T>
                )}
              </Press>
            );
          })}
        </ScrollView>
      </Col>
      <Col gap={12} accessibilityRole="radiogroup">
        <T v="18B">How do you want to pay?</T>
        {mineOpen && <Choice title="Each pays their own" detail="The others get a request in chat" trailing={formatYen(price)} selected={!group} onPress={() => setForAll(false)} />}
        <Choice
          title={everyone ? 'I pay for everyone' : mineOpen ? `I pay for the ${going.length} who are open` : 'I pay for the others'}
          detail={`We split it ${plural(going.length, 'way')} in the budget`}
          trailing={formatYen(going.reduce((sum, x) => sum + x.price, 0))}
          selected={group}
          onPress={() => setForAll(true)}
        />
      </Col>
      {group && others.length > 0 && (
        <Card>
          <T v="16B">What changes in the budget</T>
          <Line label={everyone ? 'Everyone owes you' : `${joinNames(others.map((x) => person(data, x.personId).name))} ${others.length === 1 ? 'owes' : 'owe'} you`} value={`${formatYen(price)}${others.length > 1 ? ' each' : ''}`} />
          <Line label="You get back" value={formatYen(others.reduce((sum, x) => sum + x.price, 0))} />
        </Card>
      )}
      <Group title="Pay with">{pay.row}</Group>
    </Screen>
  );
}
