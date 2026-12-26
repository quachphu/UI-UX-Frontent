import { useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/buttons';
import { Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { jumpToTravelDay, setPrefs } from '@/data/actions';
import { stopsOfDay, unpaidTickets, useData, useNow, useTrip } from '@/data/selectors';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { planLeaveReminders } from '@/features/reminders';
import { go, openTab } from '@/lib/nav';
import { plural } from '@/lib/words';
import { NotFound } from '@/features/NotFound';

/** 4.11 */
export default function Ready() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const now = useNow();
  const me = useStore((s) => s.me)!;
  const sample = useStore((s) => s.mode === 'sample');
  const saved = useStore((s) => s.prefs.offlineTrips.includes(id));
  if (!view) return <NotFound />;
  const toPay = unpaidTickets(data, id, me).length;
  const remind = async () => {
    const n = await planLeaveReminders(id, view.days, (d) => stopsOfDay(data, d), now);
    toast(n ? `${plural(n, 'reminder')} set on this phone` : 'Reminders need notifications. Turn them on in the phone settings', { problem: !n });
  };
  return (
    <Screen top={<TopBar title="Get ready" subtitle={view.trip.name} />}>
      <Group title="Before you go">
        <ListRow icon="ticket" title="Tickets" subtitle={toPay ? `${toPay} to pay by Mar 20` : 'All paid'} onPress={() => go(`/trips/${id}/tickets`)} />
        <ListRow
          icon="wifi-slash"
          title="Save for offline"
          subtitle={saved ? 'Saved on this phone' : 'Plan, tickets and maps'}
          trailing={saved ? 'Saved' : 'Save'}
          caret={false}
          onPress={() => {
            setPrefs((p) => void (p.offlineTrips = saved ? p.offlineTrips.filter((x) => x !== id) : [...p.offlineTrips, id]));
            toast(saved ? 'Not marked for offline any more' : 'Saved. It opens without internet');
          }}
        />
        <ListRow icon="users" title="People" subtitle={`${plural(view.people.length, 'person', 'people')} ${view.people.length === 1 ? 'is' : 'are'} coming`} onPress={() => go(`/trips/${id}/people`)} />
        <ListRow icon="wallet" title="Money" subtitle="See who still owes what" onPress={() => go(`/trips/${id}/budget`)} />
      </Group>
      <Group title="The travel day">
        <ListRow icon="bell" title="Reminders" subtitle="We tell you when it is time to leave" onPress={() => void remind()} />
      </Group>
      {sample && id === 'kyoto-spring' && (
        <>
          <Button
            label="Jump to Sunday, April 4"
            testID="jump"
            onPress={() => {
              jumpToTravelDay();
              openTab('home');
            }}
          />
          <T v="14R" color="textTertiary">
            Only in the sample trip. In a real trip the day comes by itself.
          </T>
        </>
      )}
    </Screen>
  );
}
