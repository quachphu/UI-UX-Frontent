import * as Device from 'expo-device';

import { Button } from '@/components/buttons';
import { Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { setPrefs } from '@/data/actions';
import { signOutOthers } from '@/data/cloud/auth';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';

/** 12.14 */
export default function Devices() {
  const sample = useStore((s) => s.mode === 'sample');
  const tablet = useStore((s) => s.prefs.tabletSignedIn) && sample;
  return (
    <Screen top={<TopBar title="Your devices" fallback="/profile/privacy" />}>
      <Group title="Signed in now">
        <ListRow icon="device-mobile" title="This phone" subtitle={`${Device.modelName ?? 'This device'}, active now`} />
        {tablet && <ListRow icon="device-mobile" title="Tablet" subtitle="Last used 3 days ago" />}
      </Group>
      {tablet && (
        <Button
          type="secondary"
          icon="sign-out"
          label="Sign out of the tablet"
          onPress={() => {
            setPrefs((p) => void (p.tabletSignedIn = false));
            toast('The tablet is signed out');
          }}
        />
      )}
      {!sample && (
        <Button
          type="secondary"
          icon="sign-out"
          label="Sign out everywhere else"
          onPress={async () => {
            const { ok } = await signOutOthers();
            toast(ok ? 'All other devices are signed out' : 'We could not reach the server. Try again', { problem: !ok });
          }}
        />
      )}
      <T v="14R" color="textTertiary">
        Do not know a device? Sign it out, then write to support.
      </T>
    </Screen>
  );
}
