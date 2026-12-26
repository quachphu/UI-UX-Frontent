import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Choice } from '@/components/forms';
import { Banner } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { AvatarStack } from '@/components/trip';
import { breakTie } from '@/data/actions';
import { destinations } from '@/data/sample/destinations';
import { useData, type TripView } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { formatYen } from '@/domain/money';
import { can } from '@/domain/roles';
import type { Vote } from '@/domain/types';
import { result } from '@/domain/votes';
import { go } from '@/lib/nav';
import { joinNames, plural } from '@/lib/words';

const numbers = ['', 'One', 'Two', 'Three', 'Four', 'Five'];

/** 6.4 */
export function TiedVote({ view, vote }: { view: TripView; vote: Vote }) {
  const data = useData();
  const me = useStore((s) => s.me)!;
  const { trip, people, role } = view;
  const [how, setHow] = useState<'again' | 'cheaper' | 'organizers'>('again');
  const r = result(vote, data.ballots);
  const tied = r.status === 'tied' ? r.options.map((o) => destinations[o.id]!).filter(Boolean) : [];
  const byPrice = [...tied].sort((a, b) => a.priceEach - b.priceEach);
  const votes = data.ballots.filter((b) => b.voteId === vote.id);
  const each = votes.filter((b) => b.optionId === tied[0]?.id).length;
  const organizers = data.members.filter((m) => m.tripId === trip.id && m.role === 'organizer').map((m) => (m.personId === me ? 'You' : person(data, m.personId).name));
  const absent = people.filter((p) => !votes.some((b) => b.personId === p.id)).map((p) => p.name);
  const may = can(role, 'changeTrip');
  const run = () => {
    if (how === 'organizers') {
      go(`/chats/${trip.id}`);
      return toast('Agree in the chat, then pick the place here');
    }
    breakTie(vote.id, how);
    toast(how === 'again' ? 'The new vote is open for 24 hours' : `You are going to ${byPrice[0]?.name}`);
  };
  return (
    <Screen tab="plan" top={<TopBar title={trip.name} subtitle="Vote closed" />}>
      <Banner
        kind="warning"
        title={`${numbers[tied.length] ?? tied.length} places have ${plural(each, 'vote')}`}
        detail={may ? `${joinNames(organizers)} ${organizers.length > 1 ? 'are organizers' : 'are the organizer'}, so you can decide.` : 'The organizers decide what happens now.'}
      />
      <T v="24B">How do you want to break the tie?</T>
      <Choice title="Vote again" detail={`Only ${joinNames(tied.map((d) => d.name))}, for 24 hours`} selected={how === 'again'} onPress={() => setHow('again')} disabled={!may} />
      <Choice
        title="Pick the cheaper place"
        detail={byPrice[1] ? `${byPrice[0]!.name}, ${formatYen(byPrice[1].priceEach - byPrice[0]!.priceEach)} less each` : ''}
        selected={how === 'cheaper'}
        onPress={() => setHow('cheaper')}
        disabled={!may}
      />
      <Choice title="Organizers decide" detail={`${joinNames(organizers)} ${organizers.length > 1 ? 'both have to agree' : 'choose'}`} selected={how === 'organizers'} onPress={() => setHow('organizers')} disabled={!may} />
      <AvatarStack people={people.filter((p) => votes.some((b) => b.personId === p.id))} />
      {absent.length > 0 && (
        <T v="14R" color="textTertiary">
          {joinNames(absent)} did not vote.
        </T>
      )}
      <Button label={how === 'again' ? 'Start the new vote' : how === 'cheaper' ? `Go to ${byPrice[0]?.name ?? ''}` : 'Talk in the chat'} disabled={!may} onPress={run} />
      <Button type="tertiary" label="Ask in chat first" onPress={() => go(`/chats/${trip.id}`)} />
    </Screen>
  );
}
