import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Stepper, SwitchRow } from '@/components/forms';
import { Group, Line } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { setBudget } from '@/data/actions';
import { useTrip } from '@/data/selectors';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { byCategory, formatYen } from '@/domain/money';
import { can } from '@/domain/roles';
import type { Category } from '@/domain/types';
import { NotFound } from '@/features/NotFound';
import { goBack } from '@/lib/nav';

const STEP = 5000;
/** How a normal trip in Japan divides its money. What was already spent counts first. */
const usual: Record<Exclude<Category, 'Other'>, number> = { Stay: 0.4, Trains: 0.3, Food: 0.2, Tickets: 0.07 };

/** 9.9 */
export default function EditBudget() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const [each, setEach] = useState(view?.trip.budgetEach ?? 80_000);
  const [warn, setWarn] = useState(view ? view.trip.warnAt !== null : true);
  if (!view || !can(view.role, 'changeTrip')) return <NotFound />;
  const n = view.people.length;
  const total = each * n;
  const spent = byCategory(view.expenses);
  let free = total;
  const plan = (Object.keys(usual) as (keyof typeof usual)[]).map((label) => {
    const done = spent.find((x) => x.label === label)?.amount ?? 0;
    const amount = Math.max(done, Math.round((total * usual[label]) / 500) * 500);
    free -= amount;
    return { label, amount };
  });
  return (
    <Screen
      top={<TopBar title="Edit budget" close fallback={`/trips/${id}/budget`} />}
      bottom={
        <Button
          label="Save budget"
          onPress={() => {
            setBudget(id, each, warn);
            goBack(`/trips/${id}/budget`);
            toast('The budget is saved');
          }}
        />
      }
    >
      <Card p={24}>
        <T v="14R" color="textSecondary" center>
          For each person
        </T>
        <Stepper value={formatYen(each)} lessLabel="5,000 yen less" moreLabel="5,000 yen more" onLess={each > STEP ? () => setEach(each - STEP) : undefined} onMore={each < 2_000_000 ? () => setEach(each + STEP) : undefined} />
        <T v="14B" center>
          {formatYen(total)} for {n === 1 ? 'you' : `all ${n}`}
        </T>
      </Card>
      <Group title="Plan by type" gap={8}>
        {plan.map((p) => (
          <Line key={p.label} label={p.label} value={formatYen(p.amount)} />
        ))}
        <Line label={free >= 0 ? 'Free money' : 'Missing'} value={formatYen(Math.abs(free))} />
      </Group>
      <SwitchRow title="Warn us at 80 percent" detail="The whole group gets the message" on={warn} onChange={setWarn} />
      <T v="14R" color="textTertiary">
        The plan by type is a guide. It uses what you already paid and a usual trip. Everyone in the group can see the budget. Only organizers can change it.
      </T>
    </Screen>
  );
}
