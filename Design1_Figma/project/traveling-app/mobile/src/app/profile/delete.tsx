import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Input } from '@/components/forms';
import { Banner, Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { deleteAccount } from '@/data/actions';
import { deleteCloudAccount } from '@/data/cloud/auth';
import { dropFile } from '@/data/files';
import { tripView, useData } from '@/data/selectors';
import { read, useStore } from '@/data/store';
import { T } from '@/design/Text';
import { goBack } from '@/lib/nav';

/** 12.12 */
export default function DeleteAccount() {
  const data = useData();
  const me = useStore((s) => s.me) ?? '';
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const open = data.trips.some((t) => tripView(data, t, me).transfers.some((x) => x.from === me || x.to === me));
  const run = async () => {
    setBusy(true);
    const { ok } = read().mode === 'cloud' ? await deleteCloudAccount() : { ok: true };
    setBusy(false);
    if (!ok) return toast('We could not reach the server. Nothing was deleted', { problem: true });
    read().profile.documents.forEach((d) => dropFile(d.uri));
    deleteAccount();
    toast('Your account is deleted');
  };
  return (
    <Screen
      testID="delete"
      top={<TopBar title="Delete your account" fallback="/profile/privacy" />}
      bottom={
        <>
          <Button type="error" icon="trash" label="Delete my account" busy={busy} disabled={text.trim().toUpperCase() !== 'DELETE'} onPress={() => void run()} />
          <Button type="secondary" label="Keep my account" onPress={() => goBack('/profile/privacy')} />
        </>
      }
    >
      <T v="24B">Before you go</T>
      {open && <Banner kind="error" title="You still have open money" detail="Settle up with your friends first. What is still open closes as it is." />}
      <Group title="What happens">
        <ListRow icon="trash" title="Your profile is removed" subtitle="Right away, with your cards and documents" />
        <ListRow icon="users" title="Your groups keep their trips" subtitle="Your name becomes Former traveler" />
        <ListRow icon="receipt" title="Payment records stay" subtitle="The law asks us to keep them" />
      </Group>
      <Input label="Type DELETE to confirm" value={text} onChangeText={setText} autoCapitalize="characters" autoCorrect={false} testID="confirm-delete" />
    </Screen>
  );
}
