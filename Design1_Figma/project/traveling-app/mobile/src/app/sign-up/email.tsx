import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Input } from '@/components/forms';
import { Screen, TopBar } from '@/components/screen';
import { sendCode } from '@/data/cloud/auth';
import { T } from '@/design/Text';
import { go } from '@/lib/nav';

const looksRight = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** 1.2 */
export default function Email() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const next = async () => {
    if (!looksRight(email)) return setError('Check the address. It looks like name@example.com');
    setBusy(true);
    const r = await sendCode(email.trim().toLowerCase());
    setBusy(false);
    if (!r.ok) return setError(r.message ?? 'We could not send the code. Try again.');
    go(`/sign-up/code?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  };
  return (
    <Screen top={<TopBar title="Your email" fallback="/welcome" />} bottom={<Button label="Send me a code" busy={busy} disabled={!email} onPress={() => void next()} />}>
      <T v="24B">What is your email?</T>
      <T color="textSecondary">We send a 6 digit code. It works the same for new and returning people, so there is no password.</T>
      <Input
        label="Email"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setError(undefined);
        }}
        error={error}
        placeholder="mai@example.com"
        autoFocus
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="go"
        onSubmitEditing={() => void next()}
      />
      <T v="14R" color="textTertiary">
        By continuing you agree to the terms and the privacy policy.
      </T>
    </Screen>
  );
}
