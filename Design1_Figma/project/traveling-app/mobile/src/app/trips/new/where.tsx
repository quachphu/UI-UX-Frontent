import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Choice, Input } from '@/components/forms';
import { Group, ListRow, Progress } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { setDraft } from '@/data/actions';
import { destinationList, destinations } from '@/data/sample/destinations';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { go } from '@/lib/nav';

/** 3.1 */
export default function Where() {
  const draft = useStore((s) => s.draft);
  const [adding, setAdding] = useState(false);
  const left = destinationList.filter((d) => !draft.places.includes(d.id));
  const enough = draft.choosing ? draft.places.length >= 2 : draft.places.length >= 1;
  const next = () => {
    if (draft.name.trim() && enough) go('/trips/new/dates');
  };
  return (
    <Screen
      top={<TopBar title="Start a trip" subtitle="Step 1 of 4" close />}
      bottom={<Button label="Continue" disabled={!draft.name.trim() || !enough} onPress={next} />}
      sheets={
        <Sheet open={adding} onClose={() => setAdding(false)} title="Add another place" gap={4}>
          {left.map((d) => (
            <ListRow
              key={d.id}
              icon="map-pin"
              title={d.name}
              subtitle={`${d.ja}, ${d.short}`}
              caret={false}
              trailing="Add"
              onPress={() => {
                setDraft({ places: [...draft.places, d.id] });
                setAdding(false);
              }}
            />
          ))}
          {!left.length && <T color="textSecondary">All places are in the vote already.</T>}
        </Sheet>
      }
    >
      <Progress step={1} />
      <T v="24B">Where are you going?</T>
      <Input label="Trip name" value={draft.name} onChangeText={(name) => setDraft({ name })} maxLength={40} placeholder="Summer trip" returnKeyType="done" />
      <Choice
        title="Let the group vote"
        detail="Suggest places and pick one together"
        selected={draft.choosing}
        onPress={() => setDraft({ choosing: true, places: draft.places.length < 2 ? ['kanazawa', 'naoshima', 'nikko'] : draft.places })}
      />
      <Choice title="I know the place" detail="Choose it now and start planning" selected={!draft.choosing} onPress={() => setDraft({ choosing: false, places: draft.places.slice(0, 1) })} />
      {draft.choosing ? (
        <>
          <Group title="Places to put in the vote">
            {draft.places.map((id) => {
              const d = destinations[id]!;
              return <ListRow key={id} icon="map-pin" title={d.name} subtitle={`${d.ja}, ${d.short}`} trailing="Remove" caret={false} onPress={() => setDraft({ places: draft.places.filter((x) => x !== id) })} />;
            })}
          </Group>
          {!enough && (
            <T v="14R" color="textAccent">
              A vote needs at least 2 places.
            </T>
          )}
          <Button type="secondary" label="Add another place" icon="plus" onPress={() => setAdding(true)} />
        </>
      ) : (
        <Group title="Your place" gap={8}>
          {destinationList.map((d) => (
            <Choice key={d.id} title={d.name} detail={`${d.ja}, ${d.short}`} selected={draft.places[0] === d.id} onPress={() => setDraft({ places: [d.id] })} />
          ))}
        </Group>
      )}
    </Screen>
  );
}
