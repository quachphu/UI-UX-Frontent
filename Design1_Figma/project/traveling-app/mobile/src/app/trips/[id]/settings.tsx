import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Calendar } from '@/components/Calendar';
import { Input, SwitchRow } from '@/components/forms';
import { QrSheet } from '@/components/Qr';
import { Banner, Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Photo } from '@/components/trip';
import { leaveTrip, renameTrip, send, setDates, setPrefs } from '@/data/actions';
import { isOnline } from '@/data/network';
import { photos } from '@/data/photos';
import { useData, useNow, useTrip } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { formatRange, localDate } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { can, canLeave } from '@/domain/roles';
import { NotFound } from '@/features/NotFound';
import { go, openTab } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 11.5, with the sheets 11.6, 11.8 and 11.9 */
export default function TripSettings() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const today = localDate(useNow());
  const me = useStore((s) => s.me)!;
  const muted = useStore((s) => s.prefs.mutedTrips.includes(id));
  const saved = useStore((s) => s.prefs.offlineTrips.includes(id));
  const [sheet, setSheet] = useState<'name' | 'dates' | 'code' | 'leave'>();
  const [name, setName] = useState(view?.trip.name ?? '');
  const [range, setRange] = useState({ start: view?.trip.start ?? '', end: view?.trip.end ?? '' });
  if (!view) return <NotFound />;
  const { trip, people, days, transfers } = view;
  const boss = can(view.role, 'changeTrip');
  const dayIds = new Set(days.map((d) => d.id));
  const booked = data.stops.some((s) => dayIds.has(s.dayId) && s.booked);
  const debt = transfers.find((t) => t.from === me || t.to === me);
  const ticket = data.tickets.some((t) => t.tripId === id && t.personId === me && t.status === 'paid');
  const mayGo = canLeave(
    data.members.filter((m) => m.tripId === id),
    me,
  );
  const close = () => setSheet(undefined);
  const flip = (list: 'mutedTrips' | 'offlineTrips') => setPrefs((p) => void (p[list] = p[list].includes(id) ? p[list].filter((x) => x !== id) : [...p[list], id]));
  const newDates = range.start !== trip.start || range.end !== trip.end;
  return (
    <Screen
      testID="trip-settings"
      top={<TopBar title="Trip settings" subtitle={trip.name} fallback={`/trips/${id}`} />}
      sheets={
        <>
          <Sheet open={sheet === 'name'} onClose={close} title="Name and picture">
            <Photo source={photos[trip.photo]} height={160} />
            <Input label="Trip name" value={name} onChangeText={setName} maxLength={40} />
            <T v="14R" color="textTertiary">
              Everyone in the group sees the same name. The picture follows the place you travel to.
            </T>
            <Button
              label="Save the name"
              disabled={!name.trim() || name.trim() === trip.name}
              onPress={() => {
                renameTrip(id, name);
                close();
                toast('The new name is saved for everyone');
              }}
            />
            <Button type="secondary" label="Keep it as it is" onPress={close} />
          </Sheet>
          <Sheet open={sheet === 'dates'} onClose={close} title="Change the dates">
            {booked ? (
              <>
                <Banner kind="warning" title="Trains and tickets are booked" detail="New dates mean changing them first." />
                <T v="14R" color="textSecondary">
                  Now: {formatRange(trip.start, trip.end)}. Ask the group before you change anything, because all {people.length} of you have to agree.
                </T>
                <Button
                  label="Ask the group in chat"
                  onPress={() => {
                    close();
                    send(id, `Can we talk about the dates? Now it is ${formatRange(trip.start, trip.end)}.`, undefined, isOnline());
                    go(`/chats/${id}`);
                  }}
                />
              </>
            ) : (
              <>
                <Calendar start={range.start} end={range.end} first={today} onChange={(start, end) => setRange({ start, end })} />
                <Button
                  label={newDates ? `Save ${formatRange(range.start, range.end)}` : 'Pick new days'}
                  disabled={!newDates}
                  onPress={() => {
                    if (!setDates(id, range.start, range.end)) return toast('A day with stops would fall away. Move its stops first', { problem: true });
                    close();
                    toast('The new dates are saved for everyone');
                  }}
                />
              </>
            )}
            <Button type="secondary" label="Keep these dates" onPress={close} />
          </Sheet>
          <QrSheet open={sheet === 'code'} onClose={close} code={trip.code} name={trip.name} />
          <Sheet open={sheet === 'leave'} onClose={close} title={`Leave ${trip.name}?`}>
            {!mayGo ? (
              <Banner kind="warning" title="You are the only organizer" detail="Make someone else an organizer first, under People and roles." />
            ) : (
              debt && (
                <Banner
                  kind="warning"
                  title={debt.to === me ? `${person(data, debt.from).name} still owes you ${formatYen(debt.amount)}` : `You still owe ${person(data, debt.to).name} ${formatYen(debt.amount)}`}
                  detail="You can leave now and settle later."
                />
              )
            )}
            <T v="14R" color="textSecondary">
              {people.length === 1 ? 'Nobody else is on this trip, so it is deleted.' : `${ticket ? 'Ask for a refund of your ticket first, if you want one. ' : ''}Your votes stay, and the group keeps the plan.`}
            </T>
            {mayGo ? (
              <Button
                type="error"
                label="Leave the trip"
                icon="sign-out"
                onPress={() => {
                  close();
                  openTab('home');
                  leaveTrip(id);
                  toast(`You left ${trip.name}`);
                }}
              />
            ) : (
              <Button
                label="People and roles"
                onPress={() => {
                  close();
                  go(`/trips/${id}/people`);
                }}
              />
            )}
            <Button
              type="secondary"
              label={debt ? 'Settle up first' : 'Stay on the trip'}
              onPress={() => {
                close();
                if (debt) go(`/trips/${id}/budget`);
              }}
            />
          </Sheet>
        </>
      }
    >
      <Group title="Trip">
        <ListRow icon="pencil-simple" title="Name and picture" subtitle={trip.name} onPress={boss ? () => setSheet('name') : undefined} />
        <ListRow icon="calendar-blank" title="Dates" subtitle={formatRange(trip.start, trip.end)} onPress={boss ? () => setSheet('dates') : undefined} />
        <ListRow icon="wallet" title="Budget" subtitle={trip.budgetEach ? `${formatYen(trip.budgetEach)} each` : 'Not set yet'} onPress={() => go(boss ? `/trips/${id}/budget/edit` : `/trips/${id}/budget`)} />
      </Group>
      <Group title="People">
        <ListRow icon="users" title="People and roles" subtitle={plural(people.length, 'person', 'people')} onPress={() => go(`/trips/${id}/people`)} />
        <ListRow icon="qr-code" title="Trip code" subtitle={trip.code} onPress={() => setSheet('code')} />
      </Group>
      <Group title="For you">
        <SwitchRow title="Messages from this trip" detail="Chat, votes and plan changes" on={!muted} onChange={() => flip('mutedTrips')} />
        <SwitchRow title="Save for offline" detail="Plan, tickets and maps" on={saved} onChange={() => flip('offlineTrips')} />
      </Group>
      <Group title="Leaving">
        <ListRow icon="sign-out" title="Leave this trip" subtitle="We help you settle up" onPress={() => setSheet('leave')} />
      </Group>
    </Screen>
  );
}
