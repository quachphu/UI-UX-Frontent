import { useState } from 'react';

import { Button } from '@/components/buttons';
import { ChipSet, Input } from '@/components/forms';
import { Group } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { saveMe } from '@/data/actions';
import { useMe } from '@/data/selectors';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { foodNeeds, staffCard } from '@/features/food';
import { goBack } from '@/lib/nav';

/** 12.6 */
export default function Food() {
  const me = useMe();
  const [needs, setNeeds] = useState(me.foodNeeds);
  const [note, setNote] = useState(me.foodNote ?? '');
  const card = staffCard(needs, note);
  return (
    <Screen
      testID="food"
      top={<TopBar title="Food needs" fallback="/profile" />}
      bottom={
        <Button
          label="Save changes"
          onPress={() => {
            saveMe({ foodNeeds: needs, foodNote: note });
            goBack('/profile');
            toast('Your food needs are saved');
          }}
        />
      }
    >
      <T color="textSecondary">We check every restaurant pick against these.</T>
      <ChipSet options={foodNeeds} values={needs} onChange={setNeeds} />
      <Input label="Something else" value={note} onChangeText={setNote} maxLength={120} placeholder="I can eat cooked fish" />
      {card && (
        <Group title="Show it to staff" gap={8}>
          <Card gap={12}>
            <T v="18B" selectable>
              {card.ja}
            </T>
            <T v="14R" color="textSecondary">
              {card.en}
            </T>
          </Card>
        </Group>
      )}
    </Screen>
  );
}
