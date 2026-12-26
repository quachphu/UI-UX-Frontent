import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, SmallButton } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { StampLanding } from '@/components/trip';
import { askEveryone, finishTrip, send } from '@/data/actions';
import { isOnline } from '@/data/network';
import { phase, useData, useNow, useTrip } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Col } from '@/design/layout';
import { T } from '@/design/Text';
import { formatStampDate, localDate } from '@/domain/dates';
import { byCategory, formatYen } from '@/domain/money';
import { can } from '@/domain/roles';
import { paysText, TransferRow } from '@/features/budget/parts';
import { NotFound } from '@/features/NotFound';
import { backTo, go, swap } from '@/lib/nav';
import { joinNames, plural } from '@/lib/words';

/** 9.15 and 9.16 */
export default function SettleUp() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const today = localDate(useNow());
  const me = useStore((s) => s.me)!;
  const [asked, setAsked] = useState(false);
  if (!view) return <NotFound />;
  const { trip, people, transfers, expenses, days, budget } = view;
  const back = `/trips/${id}`;
  if (!transfers.length) {
    const over = ['after', 'done'].includes(phase(trip, today)) || today >= trip.end;
    const close = trip.status !== 'done' && over && can(view.role, 'changeTrip');
    return (
      <Screen
        testID="even"
        top={<TopBar title="Settled" close onBack={() => backTo(back)} />}
        bottom={
          <>
            <Button
              label={close ? 'Finish the trip' : 'Back to the trip'}
              onPress={() => {
                if (!close) return backTo(back);
                finishTrip(id);
                swap(`/trips/${id}/finished`);
              }}
            />
            <Button
              type="tertiary"
              label="Thank the group in chat"
              onPress={() => {
                send(id, 'Thank you all. We are even now!', undefined, isOnline());
                swap(`/chats/${id}`);
              }}
            />
          </>
        }
      >
        <Col gap={24} align="center" justify="center" flex={1}>
          <StampLanding place={trip.name.split(' ')[0]!} kanji="済" date={formatStampDate(today)} label="Everyone is even" />
          <Col gap={8}>
            <T v="24B" center>
              Everyone is even
            </T>
            <T center color="textSecondary">
              {view.payments.length ? `${plural(view.payments.length, 'payment')} arrived. ` : ''}Nobody owes anything for this trip.
            </T>
          </Col>
        </Col>
      </Screen>
    );
  }
  const why = (to: string) => {
    const types = byCategory(expenses.filter((e) => e.paidBy === to)).map((x) => ({ Stay: 'the stay', Trains: 'the trains', Food: 'food', Tickets: 'tickets', Other: 'other costs' })[x.label]);
    return types.length ? `For ${joinNames(types.slice(0, 2))}` : undefined;
  };
  const owed = transfers.filter((t) => t.from !== me);
  return (
    <Screen testID="settle" tab="plan" top={<TopBar title="Settle up" subtitle={`${trip.name}, ${plural(people.length, 'person', 'people')}`} fallback={`${back}/budget`} />}>
      <T v="20B" accessibilityRole="header">
        {formatYen(budget.spentEach)} each
      </T>
      <Col>
        {transfers.map((t) => (
          <TransferRow
            key={t.from + t.to}
            data={data}
            transfer={t}
            me={me}
            detail={why(t.to)}
            right={t.from === me ? <SmallButton type="primary" label={`Pay ${formatYen(t.amount)}`} onPress={() => go(`/settle/${t.to}?trip=${id}`)} /> : <T v="14B">{formatYen(t.amount)}</T>}
          />
        ))}
      </Col>
      <T v="14R" color="textTertiary">
        We counted every cost and kept it to {plural(transfers.length, 'payment')}.
      </T>
      {owed.length > 0 && (
        <Button
          label={asked ? 'Everyone got a message' : 'Ask everyone to pay'}
          busy={asked}
          onPress={() => {
            setAsked(true);
            askEveryone(id, transfers, `Let us settle up for ${trip.name}. ${owed.map((t) => `${paysText(data, t, '')} ${formatYen(t.amount)}`).join('. ')}.`, isOnline());
            toast('The group got one message with the amounts');
          }}
        />
      )}
      {days.length > 0 && <Button type="secondary" label={`Back to day ${days.length}`} onPress={() => backTo(`/trips/${id}/day/${days.length}`)} />}
    </Screen>
  );
}
