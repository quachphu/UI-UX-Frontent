import { useState } from 'react';
import { View } from 'react-native';

import { Button, SmallButton } from '@/components/buttons';
import { Group, ListRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { Stamp } from '@/components/trip';
import { signOut } from '@/data/actions';
import { cardName } from '@/data/payments';
import { useData, useMe } from '@/data/selectors';
import { useStore } from '@/data/store';
import { signOutCloud } from '@/data/cloud/auth';
import { flush } from '@/data/cloud/sync';
import { Card, Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { MyPicture } from '@/features/picture';
import { go } from '@/lib/nav';
import { joinNames, plural } from '@/lib/words';

const FIRST = 6;

/** 12.1, with the sheet 12.11 */
export default function Profile() {
  const me = useMe();
  const data = useData();
  const profile = useStore((s) => s.profile);
  const prefs = useStore((s) => s.prefs);
  const mode = useStore((s) => s.mode);
  const signedIn = useStore((s) => !!s.me);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(false);
  const leave = async () => {
    await flush();
    await signOutCloud();
    signOut();
  };
  if (!signedIn) return null;
  const { stamps } = data;
  const shown = all ? stamps : stamps.slice(0, FIRST);
  const looks = { light: 'Light', dark: 'Dark', system: 'Like your phone' }[prefs.appearance];
  const money = { JPY: 'Japanese yen', USD: 'yen and US dollar', EUR: 'yen and euro' }[prefs.currency];
  return (
    <Screen
      tab="profile"
      testID="profile"
      gap={24}
      sheets={
        <Sheet open={open} onClose={() => setOpen(false)} title="Sign out?">
          <T v="14R" color="textSecondary">
            {mode === 'sample' ? 'The sample trips stay on this phone. You find them again when you sign in.' : 'Your trips stay in your account. Offline plans and tickets are removed from this phone.'}
          </T>
          <Button
            label="Sign out"
            testID="sign-out"
            onPress={() => {
              void leave();
            }}
          />
          <Button type="secondary" label="Stay signed in" onPress={() => setOpen(false)} />
        </Sheet>
      }
    >
      <Row gap={16}>
        <MyPicture name={me.name} size={56} />
        <Col flex={1}>
          <T v="24B" accessibilityRole="header">
            {me.name}
          </T>
          <T v="14R" color="textTertiary">
            {plural(data.trips.length, 'trip')} with friends
          </T>
        </Col>
        <SmallButton label="Edit profile" onPress={() => go('/profile/personal')} />
      </Row>
      <Card gap={16} p={12}>
        <Row justify="space-between">
          <T v="20B" accessibilityRole="header">
            Stamp book
          </T>
          <T v="14M" color="textTertiary">
            {plural(stamps.length, 'stamp')}
          </T>
        </Row>
        {stamps.length ? (
          <Row wrap style={{ rowGap: 16 }}>
            {shown.map((s) => (
              <View key={s.id} style={{ width: '33.33%', alignItems: 'center' }}>
                <Press onPress={() => go(`/stamps/${s.id}`)} accessibilityLabel={`Stamp from ${s.place}, ${s.date.slice(0, 4)}`}>
                  <Stamp place={s.place} kanji={s.kanji} date={s.date.slice(0, 4)} ink={s.ink} />
                </Press>
              </View>
            ))}
          </Row>
        ) : (
          <T v="14R" color="textSecondary">
            Your book is empty. You get a stamp at every place your group visits together.
          </T>
        )}
        {stamps.length > FIRST && <SmallButton label={all ? 'Show fewer' : 'See all stamps'} onPress={() => setAll(!all)} />}
      </Card>
      <Group big title="Payments">
        <ListRow icon="credit-card" title="Cards and wallets" subtitle={profile.cards[0] ? cardName(profile.cards[0]) : 'Add a card'} onPress={() => go('/profile/cards')} />
        <ListRow icon="bank" title="Getting paid back" subtitle={profile.payout === 'trip' ? 'Kept in the trip' : profile.bank ? `Bank account ending in ${profile.bank.last4}` : 'Add a bank account'} onPress={() => go('/profile/payout')} />
      </Group>
      <Group big title="Your details">
        <ListRow icon="user-circle" title="Personal information" subtitle="Name, email and birthday" onPress={() => go('/profile/personal')} />
        <ListRow icon="ticket" title="Travel documents" subtitle={profile.documents.length ? `${profile.documents.length} saved` : 'None saved yet'} onPress={() => go('/profile/documents')} />
        <ListRow icon="fork-knife" title="Food needs" subtitle={me.foodNeeds.length ? joinNames(me.foodNeeds) : 'Nothing special'} onPress={() => go('/profile/food')} />
        <ListRow icon="translate" title="Language and currency" subtitle={`English, ${money}`} onPress={() => go('/profile/language')} />
        <ListRow icon="shield-check" title="Privacy and security" subtitle={prefs.lock ? 'The app lock is on' : 'The app lock is off'} onPress={() => go('/profile/privacy')} />
      </Group>
      <Group big title="App">
        <ListRow icon="moon" title="Appearance" subtitle={looks} onPress={() => go('/profile/appearance')} />
        <ListRow icon="bell" title="Notifications" subtitle="Votes, money and time to leave" onPress={() => go('/profile/notifications')} />
        <ListRow icon="question" title="Help" subtitle="Answers and support" onPress={() => go('/help')} />
        <ListRow icon="sign-out" title="Sign out" subtitle="On this phone" caret={false} onPress={() => setOpen(true)} />
      </Group>
    </Screen>
  );
}
