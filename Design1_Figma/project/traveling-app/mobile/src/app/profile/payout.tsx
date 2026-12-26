import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Choice } from '@/components/forms';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { setProfile } from '@/data/actions';
import { cardEnded, cardName } from '@/data/payments';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { go, goBack } from '@/lib/nav';

/** 12.4 */
export default function Payout() {
  const { bank, cards, payout } = useStore((s) => s.profile);
  const [to, setTo] = useState(payout);
  const card = cards.find((x) => !cardEnded(x, new Date()));
  return (
    <Screen
      top={<TopBar title="Getting paid back" fallback="/profile" />}
      bottom={
        <Button
          label="Save changes"
          onPress={() => {
            setProfile((p) => void (p.payout = to));
            goBack('/profile');
            toast('Saved. Your friends see how to pay you');
          }}
        />
      }
    >
      <T color="textSecondary">This is where money from your friends arrives.</T>
      {bank && <Choice title={`Bank account ending in ${bank.last4}`} detail="Arrives in 1 to 2 days" selected={to === 'bank'} onPress={() => setTo('bank')} />}
      {card && <Choice title={cardName(card)} detail="Arrives in minutes, ¥100 fee" selected={to === 'card'} onPress={() => setTo('card')} />}
      <Choice title="Keep it in the trip" detail="Use it for the next shared cost" selected={to === 'trip'} onPress={() => setTo('trip')} />
      <Button type="secondary" label={bank ? 'Change the bank account' : 'Add a bank account'} icon={bank ? 'pencil-simple' : 'plus'} onPress={() => go('/profile/bank')} />
    </Screen>
  );
}
