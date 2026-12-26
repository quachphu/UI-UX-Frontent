import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, IconButton, SmallButton } from '@/components/buttons';
import { ChipPicker, Input, SwitchRow } from '@/components/forms';
import { Group } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { startVote } from '@/data/actions';
import { stopsOfDay, useData, useNow, useTrip } from '@/data/selectors';
import { Row } from '@/design/layout';
import { can } from '@/domain/roles';
import { NotFound } from '@/features/NotFound';
import { goBack } from '@/lib/nav';

const ends = [
  { value: 'hour', label: 'In 1 hour' },
  { value: 'tonight', label: 'Tonight' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'all', label: 'When all voted' },
] as const;
type End = (typeof ends)[number]['value'];
const time = /\b([01]\d|2[0-3]):[0-5]\d\b/;

function endOf(end: End, now: Date): Date {
  if (end === 'hour') return new Date(now.getTime() + 3_600_000);
  if (end === 'all') return new Date(now.getTime() + 30 * 86_400_000);
  const d = new Date(now);
  if (end === 'tomorrow') d.setDate(d.getDate() + 1);
  d.setHours(21, 0, 0, 0);
  return d > now ? d : new Date(now.getTime() + 2 * 3_600_000);
}

/** 10.4 and 10.10 */
export default function NewVote() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const now = useNow();
  const [question, setQuestion] = useState('');
  const [answers, setAnswers] = useState(['', '']);
  const [multiple, setMultiple] = useState(false);
  const [plan, setPlan] = useState(true);
  const [day, setDay] = useState(view?.days.find((d) => stopsOfDay(data, d.id).length)?.id ?? '');
  const [end, setEnd] = useState<End>('tonight');
  const [tried, setTried] = useState(false);
  if (!view || !can(view.role, 'vote')) return <NotFound />;
  const given = answers.map((a) => a.trim()).filter(Boolean);
  const double = new Set(given.map((a) => a.toLowerCase())).size < given.length;
  const times = given.length > 1 && given.every((a) => time.test(a));
  const days = view.days.filter((d) => stopsOfDay(data, d.id).length);
  const planned = plan && times && !multiple && !!day;
  const start = () => {
    setTried(true);
    if (!question.trim() || given.length < 2 || double) return;
    startVote(id, { question, answers: given, multiple, changesPlan: planned, dayId: planned ? day : undefined, closesAt: endOf(end, now).toISOString() });
    goBack(`/chats/${id}`);
    toast('Your vote is in the chat');
  };
  return (
    <Screen testID="new-vote" top={<TopBar title="New vote" close fallback={`/chats/${id}`} />} bottom={<Button label="Start the vote" onPress={start} />}>
      <Input label="Question" value={question} onChangeText={setQuestion} maxLength={120} placeholder="When do we start day 2?" error={tried && !question.trim() ? 'Write your question' : undefined} />
      {answers.map((a, i) => (
        <Row key={i} gap={4} align="flex-end">
          <Input
            style={{ flex: 1 }}
            label={`Answer ${i + 1}`}
            value={a}
            onChangeText={(t) => setAnswers(answers.map((x, j) => (j === i ? t : x)))}
            maxLength={60}
            placeholder={['08:00, before the crowds', '10:00, slow morning', '09:00, in the middle'][i] ?? 'Another answer'}
            error={tried && i < 2 && !a.trim() ? 'A vote needs two answers' : tried && double && i === answers.length - 1 ? 'Two answers are the same' : undefined}
          />
          {answers.length > 2 && <IconButton icon="x" label={`Remove answer ${i + 1}`} onPress={() => setAnswers(answers.filter((_, j) => j !== i))} />}
        </Row>
      ))}
      {answers.length < 6 && (
        <Row>
          <SmallButton label="Add an answer" icon="plus" onPress={() => setAnswers([...answers, ''])} />
        </Row>
      )}
      <SwitchRow title="Pick more than one" detail="People can choose several answers" on={multiple} onChange={setMultiple} />
      {days.length > 0 && (
        <SwitchRow
          title="Change the plan by itself"
          detail={times ? 'The winner is the new start time of the day' : 'Works when every answer has a time, like 08:00'}
          on={plan && times && !multiple}
          disabled={!times || multiple}
          onChange={setPlan}
        />
      )}
      {planned && (
        <Group title="Which day?" gap={8}>
          <ChipPicker label="Day" options={days.map((d) => ({ value: d.id, label: `Day ${d.number}` }))} value={day} onChange={setDay} />
        </Group>
      )}
      <Group title="Closes" gap={8}>
        <ChipPicker label="Closes" options={ends} value={end} onChange={setEnd} />
      </Group>
    </Screen>
  );
}
