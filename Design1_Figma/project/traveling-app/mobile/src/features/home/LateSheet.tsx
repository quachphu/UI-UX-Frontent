import { useState } from 'react';

import { Button } from '@/components/buttons';
import { ChipPicker, Input } from '@/components/forms';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { skipStop, tellLate } from '@/data/actions';
import { stopsOfDay, useData } from '@/data/selectors';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { inOrder, runLate, toMinutes, toTime } from '@/domain/schedule';

const choices = ['10', '20', '30', '45'] as const;

/** 4.3 */
export function LateSheet({ stopId, tripId, open, onClose }: { stopId?: string; tripId: string; open: boolean; onClose: () => void }) {
  const data = useData();
  const [minutes, setMinutes] = useState<string>('20');
  const [note, setNote] = useState('');
  const stop = data.stops.find((s) => s.id === stopId);
  if (!stop) return null;
  const isLunch = /lunch/i.test(stop.title);
  const name = isLunch ? 'lunch' : stop.title;
  const stops = stopsOfDay(data, stop.dayId);
  const { stops: moved, missed } = runLate(stops, stop.id, Number(minutes));
  const after = inOrder(moved).find((s) => s.position > stop.position);
  const same = after && stops.find((s) => s.id === after.id)?.startsAt === after.startsAt;
  const tell = () => {
    const time = tellLate(tripId, stop.id, Number(minutes), note);
    onClose();
    toast(`We told the group. ${isLunch ? 'Lunch' : name} is at ${time}`);
  };
  const skip = () => {
    const undo = skipStop(tripId, stop.id);
    onClose();
    toast(`${stop.title} is skipped`, { action: undo && { label: 'Undo', run: undo } });
  };
  return (
    <Sheet open={open} onClose={onClose} title="Running late">
      <T v="14R" color="textSecondary">
        How late will you be for {name} at {stop.startsAt}?
      </T>
      <ChipPicker label="How late" wrap options={choices.map((m) => ({ value: m as string, label: `${m} min` }))} value={minutes} onChange={setMinutes} />
      <Input label="Note to the group" value={note} onChangeText={setNote} maxLength={140} placeholder="Still at the pottery shop" />
      <Card>
        <T v="16B">
          We move {name} to {toTime(toMinutes(stop.startsAt) + Number(minutes))}
        </T>
        <T v="14R" color={missed ? 'textError' : 'textSecondary'}>
          {missed
            ? `You would miss ${missed.title} at ${missed.startsAt}. It is booked, so it does not move.`
            : after
              ? `${after.title} ${same ? 'still fits' : 'moves'} ${same ? 'at' : 'to'} ${after.startsAt}. Your group gets one message.`
              : 'Your group gets one message.'}
        </T>
      </Card>
      <Button label="Tell the group" onPress={tell} />
      <Button type="tertiary" label="Skip this stop instead" onPress={skip} />
    </Sheet>
  );
}
