import { Button } from '@/components/buttons';
import { ChipPicker, Stepper, SwitchRow } from '@/components/forms';
import { Group, Progress } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { setDraft } from '@/data/actions';
import { useStore } from '@/data/store';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { daysBetween } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { go } from '@/lib/nav';

const amounts = [40_000, 60_000, 80_000, 100_000];

/** 3.3 */
export default function Budget() {
  const draft = useStore((s) => s.draft);
  const each = draft.budgetEach ?? 80_000;
  const days = draft.start ? daysBetween(draft.start, draft.end) + 1 : 1;
  const set = (n: number) => setDraft({ budgetEach: Math.min(990_000, Math.max(5_000, n)) });
  const next = (skip: boolean) => {
    setDraft({ budgetEach: skip ? null : each });
    go('/trips/new/review');
  };
  return (
    <Screen
      top={<TopBar title="Start a trip" subtitle="Step 3 of 4" fallback="/trips/new/dates" />}
      bottom={
        <>
          <Button label="Continue" onPress={() => next(false)} />
          <Button type="tertiary" label="Decide later" onPress={() => next(true)} />
        </>
      }
    >
      <Progress step={3} />
      <T v="24B">How much can each person spend?</T>
      <T color="textSecondary">Places over this amount are marked in the vote.</T>
      <Card gap={12} p={24} align="center">
        <Stepper value={formatYen(each)} lessLabel="¥5,000 less" moreLabel="¥5,000 more" onLess={each > 5_000 ? () => set(each - 5_000) : undefined} onMore={() => set(each + 5_000)} />
        <T v="14R" color="textTertiary">
          For each person, {days === 1 ? '1 day' : `all ${days} days`}
        </T>
      </Card>
      <ChipPicker label="Budget" wrap options={amounts.map((a) => ({ value: String(a), label: formatYen(a) }))} value={String(each)} onChange={(v) => set(Number(v))} />
      <Group title="Splitting">
        <SwitchRow title="Split costs equally" detail="You can still change a single expense" on={draft.splitEqually} onChange={(splitEqually) => setDraft({ splitEqually })} />
        <SwitchRow title="Warn us at 80 percent" detail="The whole group gets the message" on={draft.warn} onChange={(warn) => setDraft({ warn })} />
      </Group>
    </Screen>
  );
}
