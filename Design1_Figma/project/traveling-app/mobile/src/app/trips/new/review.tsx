import { Button } from '@/components/buttons';
import { Group, ListRow, Progress } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { createTrip } from '@/data/actions';
import { destinations } from '@/data/sample/destinations';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { daysBetween, formatRange } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { backTo, go, openTab } from '@/lib/nav';
import { joinNames } from '@/lib/words';

/** 3.4 */
export default function Review() {
  const draft = useStore((s) => s.draft);
  if (!draft.start) return null;
  const days = daysBetween(draft.start, draft.end) + 1;
  const names = draft.places.map((id) => destinations[id]!.name);
  const create = () => {
    const id = createTrip();
    // The finished steps leave the history, so Back never opens an empty form.
    openTab('home');
    go(`/trips/new/done?id=${id}`);
  };
  return (
    <Screen top={<TopBar title="Start a trip" subtitle="Step 4 of 4" fallback="/trips/new/budget" />} bottom={<Button label="Create the trip" onPress={create} />}>
      <Progress step={4} />
      <T v="24B">Does this look right?</T>
      <Group>
        <ListRow icon="suitcase-rolling" title={draft.name} subtitle="Trip name" onPress={() => backTo('/trips/new/where')} />
        <ListRow icon="users" title={draft.choosing ? 'The group votes' : names[0]!} subtitle={draft.choosing ? joinNames(names) : 'Your place'} onPress={() => backTo('/trips/new/where')} />
        <ListRow icon="calendar-blank" title={formatRange(draft.start, draft.end)} subtitle={`${days} ${days === 1 ? 'day' : 'days'}, ${days - 1} ${days === 2 ? 'night' : 'nights'}`} onPress={() => backTo('/trips/new/dates')} />
        <ListRow
          icon="wallet"
          title={draft.budgetEach ? `${formatYen(draft.budgetEach)} each` : 'Budget not set yet'}
          subtitle={draft.splitEqually ? 'Costs are split equally' : 'You choose the split for each expense'}
          onPress={() => backTo('/trips/new/budget')}
        />
        <ListRow icon="currency-jpy" title="Japanese yen" subtitle="The money you plan in" />
      </Group>
      <T v="14R" color="textTertiary">
        You can change all of this later in the trip settings.
      </T>
    </Screen>
  );
}
