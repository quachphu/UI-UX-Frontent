import { useState } from 'react';

import { Button } from '@/components/buttons';
import { CodeInput } from '@/components/forms';
import { Banner } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { findTrip, signInFirst } from '@/data/join';
import { isSample } from '@/data/store';
import { T } from '@/design/Text';
import { go } from '@/lib/nav';

/** 2.2 and 2.3 */
export default function TripCode() {
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  const check = async (value: string) => {
    if (signInFirst()) return go(`/join/${value}`);
    const r = await findTrip(value);
    if (r.ok || r.reason === 'ended') return go(`/join/${value}`);
    if (r.reason === 'offline') return toast('We could not reach the server. Try again', { problem: true });
    if (r.reason === 'slow_down') return toast('Too many wrong codes. Wait 15 minutes', { problem: true });
    setBad(true);
  };
  return (
    <Screen top={<TopBar title="Join a trip" action={{ icon: 'qr-code', label: 'Scan a code', onPress: () => go('/join/scan') }} />}>
      <T v="24B">Enter the trip code</T>
      <T color="textSecondary">It has 6 letters and numbers. Ask the person who started the trip.</T>
      <CodeInput
        letters
        label="Trip code"
        value={code}
        error={bad}
        onChange={(v) => {
          setCode(v);
          setBad(false);
          if (v.length === 6) void check(v);
        }}
      />
      {bad ? (
        <>
          <Banner kind="error" title="No trip has this code" detail="The letter O and the number 0 look alike. Check the code and try again." />
          <Button
            type="secondary"
            label="Try again"
            onPress={() => {
              setCode('');
              setBad(false);
            }}
          />
        </>
      ) : (
        <Button type="secondary" label="Scan a code instead" icon="qr-code" onPress={() => go('/join/scan')} />
      )}
      {isSample() && <Banner kind="info" title="Test version: use KY0403" detail="It opens Kenji’s trip to Kyoto. OLD111 shows an invite that has ended." />}
    </Screen>
  );
}
