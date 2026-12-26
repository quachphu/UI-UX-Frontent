import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/buttons';
import { FileImage } from '@/components/FileImage';
import { Group, ListRow, PersonRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { deleteExpense, send } from '@/data/actions';
import { isOnline } from '@/data/network';
import { nameFor, useData, useNow, useTrip } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { Card, Col } from '@/design/layout';
import { T } from '@/design/Text';
import { formatDate, localDate } from '@/domain/dates';
import { formatYen, total } from '@/domain/money';
import { can } from '@/domain/roles';
import { NotFound } from '@/features/NotFound';
import { backTo, go, goBack } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 9.4 and 9.12, with the sheet 9.5 */
export default function ExpenseScreen() {
  const { id, new: fresh } = useLocalSearchParams<{ id: string; new?: string }>();
  const data = useData();
  const today = localDate(useNow());
  const me = useStore((s) => s.me)!;
  const e = data.expenses.find((x) => x.id === id);
  const view = useTrip(e?.tripId);
  const [open, setOpen] = useState(false);
  if (!e || !view) return <NotFound />;
  const back = `/trips/${e.tripId}/budget`;
  const mine = e.paidBy === me;
  const edit = (mine || can(view.role, 'changeTrip')) && !data.tickets.some((t) => t.payKey === e.id);
  const on = localDate(new Date(e.at));
  const same = e.shares.every((s) => Math.abs(s.amount - e.shares[0]!.amount) < e.shares.length);
  const status = (personId: string, amount: number) => {
    if (personId === e.paidBy) return 'Paid the full amount';
    const balance = view.balance.get(personId) ?? 0;
    if (balance >= 0) return 'Settled against other costs';
    if (total(view.expenses.filter((x) => x.paidBy === personId)) > 0 || -balance < amount) return 'Still owes part of it';
    return mine ? 'Owes you' : 'Owes all of it';
  };
  return (
    <Screen
      testID="expense"
      top={
        <TopBar
          title="Expense"
          close={fresh === '1'}
          fallback={back}
          onBack={fresh === '1' ? () => backTo(back) : undefined}
          action={edit ? { icon: 'pencil-simple', label: 'Change', onPress: () => go(`/expenses/new?trip=${e.tripId}&id=${id}`) } : undefined}
        />
      }
      bottom={fresh === '1' && <Button label="Back to budget" onPress={() => backTo(back)} />}
      sheets={
        <Sheet open={open} onClose={() => setOpen(false)} title="Delete this expense?">
          <T v="14R" color="textSecondary">
            {formatYen(e.amount)} leaves the budget and everyone’s share is counted again.
          </T>
          <Button
            type="error"
            label="Delete expense"
            icon="trash"
            onPress={() => {
              goBack(back);
              const undo = deleteExpense(id);
              toast(`${e.title} is deleted`, { action: undo && { label: 'Undo', run: undo } });
            }}
          />
          <Button type="secondary" label="Keep it" onPress={() => setOpen(false)} />
        </Sheet>
      }
    >
      <Col gap={4} align="center" style={{ paddingVertical: 8 }}>
        <T v="20B" center>
          {e.title}
        </T>
        <T v="36B" center>
          {formatYen(e.amount)}
        </T>
        <T v="14R" color="textTertiary">
          {mine ? 'You' : person(data, e.paidBy).name} paid {on === today ? 'today' : `on ${formatDate(on)}`}
        </T>
      </Col>
      <Card gap={4}>
        <T v="16B">{same ? `${formatYen(e.shares[0]?.amount === undefined ? 0 : Math.min(...e.shares.map((s) => s.amount)))} each` : `Shared by ${plural(e.shares.length, 'person', 'people')}`}</T>
        {[...e.shares]
          .sort((a, b) => Number(b.personId === me) - Number(a.personId === me))
          .map((s) => {
            const p = person(data, s.personId);
            return <PersonRow key={s.personId} person={p} title={nameFor(p, me)} detail={status(s.personId, s.amount)} right={formatYen(s.amount)} />;
          })}
      </Card>
      {(e.receipt || e.note) && (
        <Group title="Attached" gap={8}>
          {e.receipt && <FileImage uri={e.receipt} accessibilityLabel="Receipt" contentFit="contain" style={{ width: '100%', height: 240, borderRadius: 12 }} />}
          {e.note?.split('\n').map((n) => {
            const [title = '', detail] = n.split(' | ');
            return <ListRow key={n} icon={/night/.test(n) ? 'bed' : 'receipt'} title={title} subtitle={detail} />;
          })}
        </Group>
      )}
      <Button
        type="secondary"
        icon="chat-circle"
        label="Ask about this in chat"
        onPress={() => {
          send(e.tripId, undefined, { type: 'expense', expenseId: id }, isOnline());
          go(`/chats/${e.tripId}`);
        }}
      />
      {edit && <Button type="tertiary" label="Delete this expense" onPress={() => setOpen(true)} />}
    </Screen>
  );
}
