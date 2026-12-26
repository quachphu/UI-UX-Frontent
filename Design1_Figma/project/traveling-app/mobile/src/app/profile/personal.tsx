import { useState } from 'react';

import { Button, SmallButton } from '@/components/buttons';
import { Input } from '@/components/forms';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { saveMe } from '@/data/actions';
import { useMe } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { MyPicture, usePicture } from '@/features/picture';
import { goBack } from '@/lib/nav';

/** 12.2 */
export default function Personal() {
  const me = useMe();
  const profile = useStore((s) => s.profile);
  const [name, setName] = useState(me.name);
  const [phone, setPhone] = useState(profile.phone);
  const [birthday, setBirthday] = useState(profile.birthday);
  const { sheet, open } = usePicture((uri) => saveMe({ photo: uri }));
  const badDay = !!birthday && !/^(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(birthday);
  const badPhone = !!phone && phone.replace(/\D/g, '').length < 7;
  return (
    <Screen
      sheets={sheet}
      top={<TopBar title="Personal information" fallback="/profile" />}
      bottom={
        <Button
          label="Save changes"
          disabled={!name.trim() || badDay || badPhone}
          onPress={() => {
            saveMe({ name, phone, birthday });
            goBack('/profile');
            toast('Your details are saved');
          }}
        />
      }
    >
      <Row gap={16}>
        <MyPicture name={name || '?'} />
        <Col flex={1}>
          <T v="16B">Your picture</T>
          <T v="14R" color="textTertiary">
            Your groups see this
          </T>
        </Col>
        <SmallButton label="Change" icon="camera" accessibilityLabel="Change your picture" onPress={open} />
      </Row>
      <Input label="Name" value={name} onChangeText={setName} maxLength={40} helper="What your groups call you" autoComplete="name-given" />
      <Input label="Email" value={profile.email} editable={false} helper="You sign in with this. Write to support to change it" />
      <Input
        label="Phone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        placeholder="Add a phone number"
        helper="Only for restaurants when you book"
        error={badPhone ? 'This number is too short' : undefined}
      />
      <Input
        label="Birthday"
        value={birthday}
        onChangeText={(t) => {
          const d = t.replace(/\D/g, '').slice(0, 8);
          setBirthday([d.slice(0, 4), d.slice(4, 6), d.slice(6)].filter(Boolean).join('-'));
        }}
        keyboardType="number-pad"
        placeholder="2001-05-24"
        helper="Year, month, day. Some tickets cost less by age"
        error={badDay && birthday.length === 10 ? 'Check the date' : undefined}
      />
    </Screen>
  );
}
