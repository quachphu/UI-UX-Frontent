import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';

import { Button } from '@/components/buttons';
import { ChipPicker, Input, SwitchRow } from '@/components/forms';
import { EmptyState, Group } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { writeSupport } from '@/data/actions';
import { useStore } from '@/data/store';
import { validEmail } from '@/domain/email';
import { backTo, openTab } from '@/lib/nav';

const abouts = [
  { value: 'payment', label: 'A payment' },
  { value: 'ticket', label: 'A ticket' },
  { value: 'trip', label: 'A trip' },
  { value: 'account', label: 'My account' },
] as const;

/** 12.25 and 12.20 */
export default function Contact() {
  const { about: start } = useLocalSearchParams<{ about?: string }>();
  const own = useStore((s) => s.profile.email);
  const sample = useStore((s) => s.mode === 'sample');
  const [about, setAbout] = useState<(typeof abouts)[number]['value']>(start ? 'trip' : 'payment');
  const [text, setText] = useState(start ? `${start}: ` : '');
  const [email, setEmail] = useState(own);
  const [details, setDetails] = useState(true);
  const [sent, setSent] = useState(false);
  const [tried, setTried] = useState(false);
  const card = /(?:\d[ -]?){13,19}/.test(text);
  if (sent)
    return (
      <Screen
        testID="support-sent"
        top={<TopBar title="Write to support" close onBack={() => backTo('/help')} />}
        bottom={
          <>
            <Button label="Back to help" onPress={() => backTo('/help')} />
            <Button type="tertiary" label="Go to home" onPress={() => openTab('home')} />
          </>
        }
      >
        <EmptyState
          icon="paper-plane-right"
          title={sample ? 'This is how it looks' : 'We got your message'}
          text={sample ? 'In the sample your message stays on this phone and nobody reads it. If you are in danger, call 110 or 119.' : `We answer ${email} within a day. If you are in danger, call 110 or 119.`}
        />
      </Screen>
    );
  return (
    <Screen
      testID="contact"
      top={<TopBar title="Write to support" close fallback="/help" />}
      bottom={
        <Button
          label="Send message"
          onPress={() => {
            setTried(true);
            if (!text.trim() || card || !validEmail(email)) return;
            writeSupport({ about, text: text.trim(), email: email.trim(), phone: details ? `Tomotabi ${Constants.expoConfig?.version ?? ''}, ${Device.modelName ?? Platform.OS}, ${Platform.OS} ${String(Platform.Version ?? '')}` : null });
            setSent(true);
          }}
        />
      }
    >
      <Group title="What is it about?" gap={8}>
        <ChipPicker label="What is it about?" wrap options={abouts} value={about} onChange={setAbout} />
      </Group>
      <Input
        label="What happened?"
        value={text}
        onChangeText={setText}
        multiline
        maxLength={2000}
        placeholder="My card was refused twice"
        helper="Do not write card numbers here"
        error={card ? 'This looks like a card number. Please take it out' : tried && !text.trim() ? 'Tell us what happened' : undefined}
      />
      <Input label="Email for the answer" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={tried && !validEmail(email) ? 'Check your email' : undefined} />
      <SwitchRow title="Send phone details" detail="App version and phone type" on={details} onChange={setDetails} />
    </Screen>
  );
}
