import { useState } from 'react';

import { Button } from '@/components/buttons';
import { ChipSet, Input } from '@/components/forms';
import { Screen, TopBar } from '@/components/screen';
import { saveMe } from '@/data/actions';
import { useMe } from '@/data/selectors';
import { T } from '@/design/Text';
import { foodNeeds } from '@/features/food';
import { go } from '@/lib/nav';

/** 1.6 */
export default function Food() {
  const me = useMe();
  const [needs, setNeeds] = useState(me.foodNeeds);
  const [note, setNote] = useState(me.foodNote ?? '');
  const next = () => {
    saveMe({ foodNeeds: needs, foodNote: note });
    go('/sign-up/notifications');
  };
  return (
    <Screen
      top={<TopBar title="About you" subtitle="Step 2 of 3" />}
      bottom={
        <>
          <Button label="Continue" onPress={next} />
          <Button type="tertiary" label="Skip for now" onPress={() => go('/sign-up/notifications')} />
        </>
      }
    >
      <T v="24B">Anything you do not eat?</T>
      <T color="textSecondary">We check every restaurant pick against the needs of the whole group.</T>
      <ChipSet options={foodNeeds} values={needs} onChange={setNeeds} />
      <Input label="Something else" value={note} onChangeText={setNote} maxLength={120} placeholder="I can eat cooked fish" helper="Restaurants see this note when we book for the group" />
    </Screen>
  );
}
