import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, SmallButton } from '@/components/buttons';
import { Banner, EmptyState, Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { remindedLately, reminderKey, startVote } from '@/data/actions';
import { phase, placeOf, useData, useNow, useTrip } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { Col } from '@/design/layout';
import { T } from '@/design/Text';
import { costEach } from '@/domain/costs';
import { localDate } from '@/domain/dates';
import { formatYen, type Transfer } from '@/domain/money';
import { can } from '@/domain/roles';
import { categoryIcon, SpentBar, TransferRow } from '@/features/budget/parts';
import { RemindSheet } from '@/features/budget/RemindSheet';
import { NotFound } from '@/features/NotFound';
import { go } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 9.1, 9.10, 9.11, 9.13 and 9.14 */
export default function Budget() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const now = useNow();
  const me = useStore((s) => s.me)!;
  const reminded = useStore((s) => s.profile.reminded);
  const [transfer, setTransfer] = useState<Transfer>();
  const [open, setOpen] = useState(false);
  if (!view) return <NotFound />;
  const { trip, people, expenses, transfers, budget, role } = view;
  const change = can(role, 'changeTrip');
  const add = () => go(`/expenses/new?trip=${id}`);
  const top = <TopBar title="Budget" subtitle={`${trip.name}, ${plural(people.length, 'person', 'people')}`} fallback={`/trips/${id}`} action={{ icon: 'plus', label: 'Add an expense', onPress: add }} />;
  if (!expenses.length)
    return (
      <Screen tab="plan" testID="budget" top={top}>
        <EmptyState
          icon="wallet"
          title={trip.budgetEach ? `${formatYen(trip.budgetEach)} each to spend` : 'No budget yet'}
          text={`Add the first thing you pay for. We split it ${plural(people.length, 'way')} and keep track of who owes what.`}
        >
          <Col gap={8}>
            <Button label="Add an expense" icon="plus" onPress={add} />
            {change && <Button type="tertiary" label={trip.budgetEach ? 'Change the budget' : 'Set a budget'} onPress={() => go(`/trips/${id}/budget/edit`)} />}
          </Col>
        </EmptyState>
      </Screen>
    );
  const over = budget.state === 'over';
  const raise = Math.ceil((budget.spentEach + 1) / 5000) * 5000;
  const today = localDate(now);
  const ahead = view.days.filter((d) => d.date >= today).flatMap((day) => data.stops.filter((s) => s.dayId === day.id && !s.booked && !s.visitedAt).map((stop) => ({ day, stop, place: placeOf(stop), cost: costEach(stop, placeOf(stop)) })));
  const meal = ahead.filter((x) => x.place?.kind === 'food' && x.cost > 1000).sort((a, b) => b.cost - a.cost)[0];
  const optional = ahead.filter((x) => x.place?.ticketNeeded && !data.tickets.some((t) => t.stopId === x.stop.id && t.status === 'paid')).sort((a, b) => b.cost - a.cost)[0];
  return (
    <Screen tab="plan" testID="budget" gap={24} top={top} sheets={transfer && <RemindSheet key={`${transfer.from}${transfer.amount}`} trip={trip} transfer={transfer} open={open} onClose={() => setOpen(false)} />}>
      {over && <Banner kind="warning" title={`You are ${formatYen(budget.overEach)} each over budget`} detail="Everything you paid together is more than you planned." />}
      {budget.state === 'warn' && <Banner kind="warning" title={`You used ${Math.round((budget.spentEach / budget.budgetEach!) * 100)} percent of the budget`} detail={`${formatYen(budget.leftForGroup)} is left for the group.`} />}
      <Col gap={12}>
        <Col>
          <T v="30B" accessibilityRole="header">
            {formatYen(budget.spentEach)} each
          </T>
          <T v="14R" color="textTertiary">
            spent so far{budget.budgetEach ? `, from ${formatYen(budget.budgetEach)} each` : ''}
          </T>
        </Col>
        <SpentBar expenses={expenses} budget={(trip.budgetEach ?? 0) * people.length} left={budget.leftForGroup} />
      </Col>
      {over && (
        <Group title="Ways to get back">
          {meal && <ListRow icon="fork-knife" title={`Swap a meal on day ${meal.day.number}`} subtitle={`${meal.stop.title} costs about ${formatYen(meal.cost)} each`} onPress={() => go(`/stops/${meal.stop.id}`)} />}
          {optional && <ListRow icon="ticket" title={`Skip the ${optional.place!.name}`} subtitle={`Save ${formatYen(optional.cost)} each`} onPress={() => go(`/stops/${optional.stop.id}`)} />}
          <ListRow
            icon="wallet"
            title={`Raise the budget to ${formatYen(raise)}`}
            subtitle="Ask everyone with a vote"
            onPress={() => {
              startVote(id, { question: `Raise the budget to ${formatYen(raise)} each?`, answers: ['Yes', 'No, spend less'], multiple: false, changesPlan: false, closesAt: new Date(now.getTime() + 86_400_000).toISOString() });
              go(`/chats/${id}`);
            }}
          />
          <Button type="secondary" icon="chat-circle" label="Talk about it in chat" onPress={() => go(`/chats/${id}`)} />
        </Group>
      )}
      <Group big title="Settle up" right="Split equally">
        {transfers.map((t) => {
          const key = reminderKey(id, t.from);
          const late = remindedLately(reminded[key]);
          return (
            <TransferRow
              key={t.from + t.to}
              data={data}
              transfer={t}
              me={me}
              detail={t.to === me && late ? `${formatYen(t.amount)}, reminded` : undefined}
              right={
                t.to === me ? (
                  <SmallButton
                    label="Remind"
                    onPress={() => {
                      setTransfer(t);
                      setOpen(true);
                    }}
                  />
                ) : t.from === me ? (
                  <SmallButton type="primary" label="Pay" onPress={() => go(`/settle/${t.to}?trip=${id}`)} />
                ) : undefined
              }
            />
          );
        })}
        {!transfers.length && <T color="textSecondary">Everyone is even right now.</T>}
        {transfers.length > 0 && ['after', 'during'].includes(phase(trip, today)) && <Button type="secondary" style={{ marginTop: 8 }} label="Settle up for the trip" onPress={() => go(`/trips/${id}/settle`)} />}
      </Group>
      <Group big title="Expenses">
        {expenses.map((e) => (
          <ListRow key={e.id} icon={categoryIcon[e.category]} title={e.title} subtitle={`${e.paidBy === me ? 'You' : person(data, e.paidBy).name} paid`} trailing={formatYen(e.amount)} onPress={() => go(`/expenses/${e.id}`)} />
        ))}
      </Group>
      <Col>
        <Button label="Add an expense" icon="plus" onPress={add} />
        {change && (
          <ListRow
            icon="pencil-simple"
            title="Edit the budget"
            subtitle={trip.budgetEach ? `${formatYen(trip.budgetEach)} each${trip.warnAt ? `, warn at ${trip.warnAt * 100} percent` : ''}` : 'Not set yet'}
            onPress={() => go(`/trips/${id}/budget/edit`)}
          />
        )}
      </Col>
    </Screen>
  );
}
