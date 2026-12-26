import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Input } from '@/components/forms';
import { Banner } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { setProfile } from '@/data/actions';
import { gateway } from '@/data/payments';
import { useMe } from '@/data/selectors';
import { goBack } from '@/lib/nav';

/** 12.18. Only the bank name and the last four numbers stay in the app. */
export default function Bank() {
  const me = useMe();
  const [bank, setBank] = useState('');
  const [number, setNumber] = useState('');
  const [name, setName] = useState(me.name.toUpperCase());
  const good = bank.trim() && number.length === 7 && name.trim();
  return (
    <Screen
      top={<TopBar title="Add an account" close fallback="/profile/payout" />}
      bottom={
        <Button
          label="Save account"
          disabled={!good}
          onPress={() => {
            setProfile((p) => {
              p.bank = { name: bank.trim(), last4: number.slice(-4) };
              p.payout = 'bank';
            });
            goBack('/profile/payout');
            toast('Your account is saved');
          }}
        />
      }
    >
      {gateway.test && <Banner kind="info" title="This is a test" detail="Do not type a real account number." />}
      <Input label="Bank" value={bank} onChangeText={setBank} maxLength={60} placeholder="Kyoto Minami Bank" />
      <Input
        label="Account number"
        value={number}
        onChangeText={(t) => setNumber(t.replace(/\D/g, '').slice(0, 7))}
        keyboardType="number-pad"
        placeholder="0123456"
        helper="7 numbers, on your card or bank book"
        error={number && number.length < 7 ? `${7 - number.length} more` : undefined}
      />
      <Input label="Name on the account" value={name} onChangeText={(t) => setName(t.toUpperCase())} autoCapitalize="characters" maxLength={60} helper="In capital letters" />
    </Screen>
  );
}
