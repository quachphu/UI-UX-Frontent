import { useState } from 'react';

import { Button } from '@/components/buttons';
import { SearchBar } from '@/components/forms';
import { EmptyState, Group, PersonRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { openChatWith } from '@/data/actions';
import { openTrips, tripsWith, useData } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { swap } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 10.8 */
export default function NewChat() {
  const data = useData();
  const me = useStore((s) => s.me)!;
  const [q, setQ] = useState('');
  const ids = [...new Set(data.members.map((m) => m.personId))].filter((id) => id !== me);
  const people = ids.map((id) => ({ p: person(data, id), n: tripsWith(data, me, id).length })).filter(({ p }) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const first = openTrips(data)[0];
  return (
    <Screen testID="new-chat" top={<TopBar title="New chat" close fallback="/chat" />}>
      {ids.length > 0 && <SearchBar value={q} onChange={setQ} placeholder="Search people" />}
      {ids.length > 0 ? (
        <Group title="From your trips">
          {people.map(({ p, n }) => (
            <PersonRow key={p.id} person={p} detail={`${plural(n, 'trip')} together`} onPress={() => swap(`/chats/${openChatWith(p.id)}`)} />
          ))}
          {!people.length && <T color="textSecondary">Nobody with this name.</T>}
        </Group>
      ) : (
        <EmptyState icon="users" title="Nobody here yet" text="People from your trips show up here. Invite someone to start." />
      )}
      <Button type="secondary" icon="user-plus" label="Invite someone new" onPress={() => swap(first ? `/trips/${first.id}/invite` : '/trips/new/where')} />
    </Screen>
  );
}
