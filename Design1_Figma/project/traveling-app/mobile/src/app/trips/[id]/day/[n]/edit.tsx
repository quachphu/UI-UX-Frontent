import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, IconButton } from '@/components/buttons';
import { Banner } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { SortableList } from '@/components/SortableList';
import { toast } from '@/components/Toast';
import { StopMarker } from '@/components/trip';
import { saveOrder } from '@/data/actions';
import { placeOf, stopsOfDay, useData, useTrip } from '@/data/selectors';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { weekday } from '@/domain/dates';
import { checkFit, clash, reorder, without } from '@/domain/schedule';
import { NotFound } from '@/features/NotFound';
import { goBack } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 7.14, 7.15 and 7.43 to 7.45, with the sheet 7.16 */
export default function EditDay() {
  const { c } = useTheme();
  const { id, n } = useLocalSearchParams<{ id: string; n: string }>();
  const view = useTrip(id);
  const data = useData();
  const day = view?.days.find((d) => d.number === Number(n));
  const [stops, setStops] = useState(() => stopsOfDay(data, day?.id));
  const [removing, setRemoving] = useState<string>();
  const [open, setOpen] = useState(false);
  if (!view || !day) return <NotFound />;
  const saved = stopsOfDay(data, day.id);
  const changed = JSON.stringify(saved) !== JSON.stringify(stops);
  const hit = clash(stops);
  const closed = stops.map((s) => ({ s, fit: checkFit(s, [], placeOf(s), weekday(day.date)) })).find((x) => !x.fit.ok);
  const leave = () => goBack(`/trips/${id}/day/${n}`);
  const save = () => {
    saveOrder(day.id, stops);
    leave();
    toast('The new order is saved for everyone', { action: { label: 'Undo', run: () => saveOrder(day.id, saved) } });
  };
  return (
    <Screen
      testID="edit-day"
      top={<TopBar title={`Edit day ${n}`} close onBack={leave} />}
      bottom={
        <>
          <Button label="Save the new order" disabled={!changed || !!hit} onPress={save} />
          <Button type="tertiary" label="Discard changes" onPress={leave} />
        </>
      }
      sheets={
        <Sheet open={open} onClose={() => setOpen(false)} title="Remove this stop?">
          <T v="14R" color="textSecondary">
            It leaves the day for all {plural(view.people.length, 'person', 'people')}. The other times stay the same.
          </T>
          <Button
            type="error"
            label="Remove the stop"
            icon="trash"
            onPress={() => {
              if (removing) setStops(without(stops, removing));
              setOpen(false);
            }}
          />
          <Button type="secondary" label="Keep it" onPress={() => setOpen(false)} />
        </Sheet>
      }
    >
      <T v="14R" color="textSecondary">
        Hold the dots and drag to change the order. Times update by themselves. Booked stops keep their time.
      </T>
      <SortableList
        ids={stops.map((s) => s.id)}
        label={(sid) => stops.find((s) => s.id === sid)?.title ?? ''}
        onOrder={(ids) => setStops((now) => reorder(now, ids))}
        row={(sid, handle) => {
          const s = stops.find((x) => x.id === sid)!;
          return (
            <Row gap={12} style={{ flex: 1, paddingLeft: 12, paddingRight: 4, borderRadius: radius.r12, backgroundColor: c.surfacePrimary }}>
              {handle}
              <StopMarker day={day.number} stop={s.position} />
              <Col flex={1}>
                <T v="16B" numberOfLines={1}>
                  {s.title}
                </T>
                <T v="14R" color="textTertiary">
                  {s.startsAt}
                  {s.booked ? ', booked' : ''}
                </T>
              </Col>
              {!s.booked && (
                <IconButton
                  icon="trash"
                  label={`Remove ${s.title}`}
                  size={20}
                  onPress={() => {
                    setRemoving(sid);
                    setOpen(true);
                  }}
                />
              )}
            </Row>
          );
        }}
      />
      {hit ? (
        <Banner kind="error" title="This order does not work" detail={`The group cannot be at ${hit.title} by ${hit.startsAt}. It is booked, so its time stays.`} />
      ) : closed && !closed.fit.ok ? (
        <Banner kind="warning" title={`Check ${closed.s.title}`} detail={closed.fit.text} />
      ) : (
        day.id === 'kd2' && <Banner kind="info" title="Your group sees it too" detail="After you save, the new order shows up for everyone right away." />
      )}
    </Screen>
  );
}
