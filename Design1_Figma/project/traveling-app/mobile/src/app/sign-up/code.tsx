import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { Button, SmallButton } from '@/components/buttons';
import { CodeInput } from '@/components/forms';
import { Banner } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { startAccount } from '@/data/actions';
import { checkCode, cloudReady, sendCode } from '@/data/cloud/auth';
import { arrive } from '@/data/cloud/sync';
import { read } from '@/data/store';
import { Row } from '@/design/layout';
import { T } from '@/design/Text';
import { goBack, swap } from '@/lib/nav';

const SAMPLE_CODE = '418207';
const TRIES = 5;

/** 1.3 and 1.4 */
export default function Code() {
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  const [tries, setTries] = useState(TRIES);
  const [wait, setWait] = useState(60);
  useEffect(() => {
    const t = setInterval(() => setWait((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const check = async (value: string) => {
    if (!cloudReady) {
      if (value !== SAMPLE_CODE) return fail();
      startAccount(email);
    } else {
      const r = await checkCode(email, value);
      if (!r.ok) {
        if (r.wrong) return fail();
        setCode('');
        return void toast(r.message ?? 'Try again', { problem: true });
      }
      startAccount(email, 'cloud', r.id!);
      await arrive();
    }
    swap(read().onboarded ? '/' : '/sign-up/name');
  };
  const fail = () => {
    setBad(true);
    setTries((t) => t - 1);
  };
  const again = async () => {
    setCode('');
    setBad(false);
    setTries(TRIES);
    setWait(60);
    const r = await sendCode(email);
    toast(r.ok ? 'New code sent' : (r.message ?? 'We could not send the code'), { problem: !r.ok });
  };
  const out = tries <= 0;
  return (
    <Screen top={<TopBar title="Check your email" fallback="/sign-up/email" />}>
      <T v="24B">Enter the 6 digit code</T>
      <T color="textSecondary">Sent to {email}. It works for 10 minutes.</T>
      <CodeInput
        label="6 digit code"
        value={code}
        error={bad}
        onChange={(v) => {
          if (out) return;
          setCode(v);
          setBad(false);
          if (v.length === 6) void check(v);
        }}
      />
      {bad ? (
        <>
          <Banner kind="error" title="That code did not match" detail={out ? 'Please send a new code.' : `Check the newest email from us, or send a new code. You have ${tries} ${tries === 1 ? 'try' : 'tries'} left.`} />
          <Button type="secondary" label="Send a new code" onPress={() => void again()} />
        </>
      ) : (
        <Row justify="space-between">
          {wait ? (
            <T v="14R" color="textTertiary">
              New code in 0:{String(wait).padStart(2, '0')}
            </T>
          ) : (
            <SmallButton type="tertiary" label="Send a new code" onPress={() => void again()} />
          )}
          <SmallButton type="tertiary" label="Change email" onPress={() => goBack('/sign-up/email')} />
        </Row>
      )}
      {!cloudReady && <Banner kind="info" title={`Test version: use ${SAMPLE_CODE}`} detail="No email is sent yet. Any other code shows the error." />}
    </Screen>
  );
}
