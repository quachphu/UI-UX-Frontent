import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Input, SwitchRow } from '@/components/forms';
import { Banner } from '@/components/rows';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { recordPayment, remind, remindedLately, reminderKey } from '@/data/actions';
import { isOnline } from '@/data/network';
import { person } from '@/data/state';
import { useData } from '@/data/selectors';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { addDays, dayOfMonth, shortMonth } from '@/domain/dates';
import { formatYen, type Transfer } from '@/domain/money';
import type { Trip } from '@/domain/types';

/** 9.6 */
export function RemindSheet({ trip, transfer, open, onClose }: { trip: Trip; transfer: Transfer; open: boolean; onClose: () => void }) {
  const data = useData();
  const name = person(data, transfer.from).name;
  const at = useStore((s) => s.profile.reminded[reminderKey(trip.id, transfer.from)]);
  const late = remindedLately(at);
  const [text, setText] = useState(`Hi ${name}, here is your share for ${trip.name}: ${formatYen(transfer.amount)}`);
  const [again, setAgain] = useState(true);
  const day = addDays(trip.start, -7);
  return (
    <Sheet open={open} onClose={onClose} title={`Remind ${name}`}>
      <T v="14R" color="textSecondary">
        {name} owes you {formatYen(transfer.amount)}. We send one friendly message with the amount.
      </T>
      <Input label="Your message" value={text} onChangeText={setText} maxLength={200} multiline />
      <SwitchRow title="Remind again before the trip" detail={`On ${shortMonth(day)} ${dayOfMonth(day)}, only if it is still open`} on={again} onChange={setAgain} />
      {late && <Banner kind="info" title="Already reminded this week" detail="We never send more than one reminder a week." />}
      <Button
        label="Send reminder"
        disabled={late || !text.trim()}
        onPress={() => {
          remind(trip.id, transfer.from, text.trim(), isOnline());
          onClose();
          toast(`${name} got your reminder`);
        }}
      />
      <Button
        type="tertiary"
        label="Mark as paid in cash"
        onPress={() => {
          recordPayment({ tripId: trip.id, from: transfer.from, to: transfer.to, amount: transfer.amount, method: 'cash', status: 'done' });
          onClose();
          toast(`${name} and you are even for this`);
        }}
      />
    </Sheet>
  );
}
