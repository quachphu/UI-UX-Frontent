import { useState } from 'react';

import { Button, SmallButton } from '@/components/buttons';
import { Input } from '@/components/forms';
import { Screen, TopBar } from '@/components/screen';
import { saveMe, signOut } from '@/data/actions';
import { useMe } from '@/data/selectors';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { MyPicture, usePicture } from '@/features/picture';
import { go, swap } from '@/lib/nav';

/** 1.5 */
export default function Name() {
  const me = useMe();
  const [name, setName] = useState(me.name === 'Former traveler' ? '' : me.name);
  const { sheet, open } = usePicture((uri) => saveMe({ photo: uri }));
  const next = () => {
    if (!name.trim()) return;
    saveMe({ name });
    go('/sign-up/food');
  };
  return (
    <Screen
      top={
        <TopBar
          title="About you"
          subtitle="Step 1 of 3"
          onBack={() => {
            signOut();
            swap('/welcome');
          }}
        />
      }
      bottom={<Button label="Continue" disabled={!name.trim()} onPress={next} />}
      sheets={sheet}
    >
      <T v="24B">What should your group call you?</T>
      <Row gap={16}>
        <MyPicture name={name || '?'} />
        <Col flex={1}>
          <T v="16B">Your picture</T>
          <T v="14R" color="textTertiary">
            Use a photo or keep your letter
          </T>
        </Col>
        <SmallButton label="Add photo" icon="camera" onPress={open} />
      </Row>
      <Input label="Name" value={name} onChangeText={setName} maxLength={40} autoFocus autoComplete="name-given" textContentType="givenName" returnKeyType="next" onSubmitEditing={next} />
    </Screen>
  );
}
