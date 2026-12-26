import { useState } from 'react';
import { Platform } from 'react-native';

import { Button } from '@/components/buttons';
import { Input } from '@/components/forms';
import { Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { setProfile } from '@/data/actions';
import { cardEnded, cardName } from '@/data/payments';
import { useStore } from '@/data/store';
import { Icon } from '@/design/Icon';
import { Row } from '@/design/layout';
import { T } from '@/design/Text';
import { formatEnds, validEnds } from '@/domain/cards';
import type { PayCard } from '@/domain/types';
import { go } from '@/lib/nav';

/** 12.3, with the sheets 12.15 and 12.19 */
export default function Cards() {
  const cards = useStore((s) => s.profile.cards);
  const [card, setCard] = useState<PayCard>();
  const [sheet, setSheet] = useState<'options' | 'date' | 'remove'>();
  const [ends, setEnds] = useState('');
  const close = () => setSheet(undefined);
  const first = cards[0]?.id === card?.id;
  const name = card ? cardName(card) : '';
  return (
    <Screen
      testID="cards"
      top={<TopBar title="Cards and wallets" fallback="/profile" action={{ icon: 'plus', label: 'Add a card', onPress: () => go('/cards/new') }} />}
      sheets={
        <>
          <Sheet open={sheet === 'options'} onClose={close} title={name} gap={4}>
            <ListRow
              icon="check-circle-fill"
              title="Use this card first"
              subtitle={first ? 'On now' : 'For new payments'}
              caret={false}
              onPress={() => {
                setProfile((p) => void p.cards.sort((a, b) => Number(b.id === card?.id) - Number(a.id === card?.id)));
                close();
                toast(`${name} is used first`);
              }}
            />
            <ListRow
              icon="pencil-simple"
              title="Change the end date"
              subtitle={card?.ends}
              onPress={() => {
                setEnds(card?.ends ?? '');
                setSheet('date');
              }}
            />
            <ListRow icon="trash" title="Remove card" subtitle="Open payments move to another card" onPress={() => setSheet('remove')} />
          </Sheet>
          <Sheet open={sheet === 'date'} onClose={close} title="New end date">
            <Input label="Ends" value={ends} onChangeText={(t) => setEnds(formatEnds(t))} keyboardType="number-pad" placeholder="08 / 29" error={ends.length === 7 && !validEnds(ends, new Date()) ? 'Use a later month' : undefined} />
            <Button
              label="Save the date"
              disabled={!validEnds(ends, new Date())}
              onPress={() => {
                setProfile((p) => {
                  const x = p.cards.find((y) => y.id === card?.id);
                  if (x) x.ends = ends;
                });
                close();
                toast('The end date is saved');
              }}
            />
          </Sheet>
          <Sheet open={sheet === 'remove'} onClose={close} title={`Remove ${name}?`}>
            <T v="14R" color="textSecondary">
              {first ? 'It is your usual card. ' : ''}Open payments wait until you pick another one, and nothing is charged today.
            </T>
            <Button
              type="error"
              label="Remove the card"
              icon="trash"
              onPress={() => {
                setProfile((p) => void (p.cards = p.cards.filter((x) => x.id !== card?.id)));
                close();
                toast(`${name} is removed`);
              }}
            />
            <Button type="secondary" label="Keep it" onPress={close} />
          </Sheet>
        </>
      }
    >
      {cards.length > 0 && (
        <Group title="Your cards">
          {cards.map((x, i) => (
            <ListRow
              key={x.id}
              icon="credit-card"
              title={cardName(x)}
              subtitle={cardEnded(x, new Date()) ? 'Ended, please replace' : i === 0 ? 'Used first' : 'Ready'}
              trailing={x.ends}
              onPress={() => {
                setCard(x);
                setSheet('options');
              }}
            />
          ))}
        </Group>
      )}
      <Group title="Wallets">
        <ListRow icon="apple-logo" title="Apple Pay" subtitle={Platform.OS === 'ios' ? 'Ready to use' : 'Not on this phone'} trailing={Platform.OS === 'ios' ? 'On' : 'Off'} />
        <ListRow icon="google-logo" title="Google Pay" subtitle={Platform.OS === 'android' ? 'Ready to use' : 'Not on this phone'} trailing={Platform.OS === 'android' ? 'On' : 'Off'} />
      </Group>
      <Button type="secondary" label="Add a card" icon="plus" onPress={() => go('/cards/new')} />
      <Row gap={8} align="flex-start">
        <Icon name="shield-check" size={20} color="iconSuccess" />
        <T v="14R" color="textSecondary" style={{ flex: 1 }}>
          Cards are kept by our payment partner. Your group never sees them.
        </T>
      </Row>
    </Screen>
  );
}
