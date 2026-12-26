import { useState } from 'react';

import { Button } from '@/components/buttons';
import { ChipPicker, Stepper } from '@/components/forms';
import { Banner, Group } from '@/components/rows';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { moveStop, removeStop } from '@/data/actions';
import { daysOf, placeOf, stopsOfDay, useData } from '@/data/selectors';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { weekday } from '@/domain/dates';
import { checkFit, toMinutes, toTime } from '@/domain/schedule';
import type { Stop, Trip } from '@/domain/types';
import { goBack } from '@/lib/nav';
import { plural } from '@/lib/words';

type Props = { stop: Stop; trip: Trip; open: boolean; onClose: () => void };

/** 7.30 */
export function MoveSheet({ stop, trip, open, onClose }: Props) {
  const data = useData();
  const days = daysOf(data, trip.id);
  const [dayId, setDay] = useState(stop.dayId);
  const [time, setTime] = useState(stop.startsAt);
  const day = days.find((d) => d.id === dayId)!;
  const fit = checkFit({ ...stop, startsAt: time }, stopsOfDay(data, dayId), placeOf(stop), weekday(day.date));
  const same = dayId === stop.dayId && time === stop.startsAt;
  const step = (by: number) => () => setTime(toTime(Math.min(23 * 60 + 45, Math.max(5 * 60, toMinutes(time) + by))));
  return (
    <Sheet open={open} onClose={onClose} title={`Move ${stop.title}`}>
      <Group title="Day" gap={8}>
        <ChipPicker label="Day" wrap options={days.map((d) => ({ value: d.id, label: `Day ${d.number}` }))} value={dayId} onChange={setDay} />
      </Group>
      <Card>
        <T v="14R" color="textSecondary">
          Start time
        </T>
        <Stepper value={time} lessLabel="15 minutes earlier" moreLabel="15 minutes later" onLess={step(-15)} onMore={step(15)} />
      </Card>
      {fit.ok ? <Banner kind="success" title={same ? 'This is the time now' : 'This still fits'} detail="It is open then, and the other times stay the same." /> : <Banner kind="warning" title="This does not fit" detail={fit.text} />}
      <Button
        label="Save the new time"
        disabled={!fit.ok || same}
        onPress={() => {
          moveStop(stop.id, dayId, time);
          onClose();
          toast(`${stop.title} is on day ${day.number} at ${time}`);
        }}
      />
      <Button type="tertiary" label="Keep the old time" onPress={onClose} />
    </Sheet>
  );
}

/** 7.16 */
export function RemoveSheet({ stop, trip, open, onClose }: Props) {
  const people = useData().members.filter((m) => m.tripId === trip.id).length;
  return (
    <Sheet open={open} onClose={onClose} title="Remove this stop?">
      <T v="14R" color="textSecondary">
        It leaves the day for all {plural(people, 'person', 'people')}. The other times stay the same.
      </T>
      <Button
        type="error"
        label="Remove the stop"
        icon="trash"
        onPress={() => {
          goBack(`/trips/${trip.id}`);
          const undo = removeStop(stop.id);
          toast(`${stop.title} is removed`, { action: undo && { label: 'Undo', run: undo } });
        }}
      />
      <Button type="secondary" label="Keep it" onPress={onClose} />
    </Sheet>
  );
}
