import { Button } from '@/components/buttons';
import { Calendar } from '@/components/Calendar';
import { ChipPicker } from '@/components/forms';
import { Progress } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { setDraft } from '@/data/actions';
import { useNow } from '@/data/selectors';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { daysBetween, formatRange, localDate } from '@/domain/dates';
import { go } from '@/lib/nav';

const LONGEST = 30;

/** 3.2 */
export default function Dates() {
  const draft = useStore((s) => s.draft);
  const today = localDate(useNow());
  const days = draft.start ? daysBetween(draft.start, draft.end) + 1 : 0;
  const long = days > LONGEST;
  return (
    <Screen
      top={<TopBar title="Start a trip" subtitle="Step 2 of 4" fallback="/trips/new/where" />}
      bottom={<Button label={days ? `Continue with ${days} ${days === 1 ? 'day' : 'days'}` : 'Pick your days'} disabled={!days || long} onPress={() => go('/trips/new/budget')} />}
    >
      <Progress step={2} />
      <T v="24B">When do you travel?</T>
      <ChipPicker
        label="Dates"
        options={[
          { value: 'known', label: 'I know the dates' },
          { value: 'vote', label: 'Let the group choose' },
        ]}
        value={draft.voteDates ? 'vote' : 'known'}
        onChange={(v) => setDraft({ voteDates: v === 'vote' })}
      />
      {draft.voteDates && <T color="textSecondary">Pick the dates that you like best. We ask the group in the chat if they work.</T>}
      <Calendar start={draft.start} end={draft.end} first={today} onChange={(start, end) => setDraft({ start, end })} />
      <T v="16B">{days ? formatRange(draft.start, draft.end) : 'Tap the first day, then the last day.'}</T>
      {long && (
        <T v="14R" color="textError">
          A trip can have up to {LONGEST} days.
        </T>
      )}
    </Screen>
  );
}
