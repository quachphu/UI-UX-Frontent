import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Choice } from '@/components/forms';
import { LineCard } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Avatar } from '@/components/trip';
import { recordPayment, setCheckout } from '@/data/actions';
import { cardName } from '@/data/payments';
import { debtTo, useData } from '@/data/selectors';
import { person } from '@/data/state';
import { newId, useStore } from '@/data/store';
import { Icon } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { shortMonth } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { ConfirmSheet, usePayCard } from '@/features/pay/PayWith';
import { NotFound } from '@/features/NotFound';
import { go, swap } from '@/lib/nav';

/** 9.7, with the sheet 9.17 */
export default function PayBack() {
  const { person: to, trip: tripId, cards } = useLocalSearchParams<{ person: string; trip?: string; cards?: string }>();
  const data = useData();
  const me = useStore((s) => s.me)!;
  const bank = useStore((s) => s.profile.bank);
  const pay = usePayCard(cards === '1');
  const [method, setMethod] = useState<'card' | 'bank'>('card');
  const [open, setOpen] = useState(false);
  const debt = debtTo(data, me, to, tripId);
  if (!debt) return <NotFound />;
  const { trip, amount, view } = debt;
  const p = person(data, to);
  const lines = view.expenses.filter((e) => e.paidBy === to && e.shares.some((s) => s.personId === me)).map((e) => ({ label: e.title, value: e.shares.find((s) => s.personId === me)!.amount }));
  const rest = amount - lines.reduce((sum, l) => sum + l.value, 0);
  if (rest) lines.push({ label: rest < 0 ? 'What you already paid' : 'Other shared costs', value: rest });
  const done = `/settle/${to}/done?trip=${trip.id}&amount=${amount}`;
  const start = () => {
    setCheckout({ kind: 'settle', key: newId(), amount, what: `Pay back ${p.name}`, method, card: method === 'card' ? pay.card : undefined, from: `/settle/${to}?trip=${trip.id}`, state: 'working', tripId: trip.id, to });
    swap('/pay');
  };
  return (
    <Screen
      testID="pay-back"
      top={<TopBar title={`Pay back ${p.name}`} fallback={`/trips/${trip.id}/budget`} />}
      bottom={
        <>
          <Button label={`Pay ${formatYen(amount)}`} icon="lock" onPress={() => (method === 'card' && !pay.card ? pay.choose() : method === 'bank' && !bank ? go('/profile/bank') : setOpen(true))} />
          <Button
            type="tertiary"
            label="I paid in cash"
            onPress={() => {
              recordPayment({ tripId: trip.id, from: me, to, amount, method: 'cash', status: 'done' });
              swap(done);
            }}
          />
        </>
      }
      sheets={
        <>
          {pay.sheet}
          <ConfirmSheet
            open={open}
            onClose={() => setOpen(false)}
            title={`Pay ${p.name} ${formatYen(amount)}?`}
            total={amount}
            lines={[
              { label: 'For', value: trip.name },
              { label: 'To', value: p.name },
              { label: 'From', value: method === 'card' ? (pay.card ? cardName(pay.card) : '') : `Bank account ending in ${bank?.last4 ?? ''}` },
            ]}
            note="You can stop the payment until it is sent."
            onPay={start}
          />
        </>
      }
    >
      <Row gap={12} justify="center">
        <Avatar person={person(data, me)} />
        <Icon name="caret-right" size={20} color="iconSubtle" />
        <Avatar person={p} />
      </Row>
      <Col align="center">
        <T v="48B">{formatYen(amount)}</T>
        <T v="14R" color="textTertiary" center>
          From {trip.name}, {shortMonth(trip.start)} {trip.start.slice(0, 4)}
        </T>
      </Col>
      <LineCard lines={lines.map((l) => ({ label: l.label, value: formatYen(l.value) }))} />
      <Col gap={12} accessibilityRole="radiogroup">
        <T v="20B">Pay with</T>
        <Choice title={pay.card ? cardName(pay.card) : 'A card'} detail="No fee" selected={method === 'card'} onPress={() => (method === 'card' ? pay.choose() : setMethod('card'))} />
        <Choice title={bank ? `Bank account ending in ${bank.last4}` : 'Bank account'} detail={bank ? 'Arrives in 1 to 2 days' : 'Add your account first'} selected={method === 'bank'} onPress={() => setMethod('bank')} />
        {method === 'card' && <Button type="tertiary" label="Use another card" onPress={pay.choose} />}
      </Col>
    </Screen>
  );
}
