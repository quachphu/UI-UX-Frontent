import { SwitchRow } from '@/components/forms';
import { Group } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { setPrefs } from '@/data/actions';
import type { Prefs } from '@/data/state';
import { useStore } from '@/data/store';

const groups: { title: string; rows: { key: keyof Prefs['notify']; title: string; detail: string }[] }[] = [
  {
    title: 'Trips',
    rows: [
      { key: 'plan', title: 'Plan changes', detail: 'Stops added, moved or removed' },
      { key: 'votes', title: 'Votes', detail: 'New votes and results' },
      { key: 'leave', title: 'Time to leave', detail: '30 minutes before a train or booking' },
    ],
  },
  {
    title: 'Money',
    rows: [
      { key: 'expenses', title: 'New expenses', detail: 'When someone adds a shared cost' },
      { key: 'payments', title: 'Payments and reminders', detail: 'When someone pays you or asks' },
    ],
  },
  {
    title: 'Chat',
    rows: [
      { key: 'allMessages', title: 'All messages', detail: 'Every message in your trips' },
      { key: 'mentions', title: 'Only when I am named', detail: 'Someone writes your name' },
    ],
  },
  { title: 'Quiet hours', rows: [{ key: 'quiet', title: 'No messages at night', detail: '22:00 to 07:00, trains still come through' }] },
];

/** 12.9 */
export default function NotificationSettings() {
  const notify = useStore((s) => s.prefs.notify);
  const set = (key: keyof Prefs['notify'], on: boolean) =>
    setPrefs((p) => {
      p.notify[key] = on;
      // The two chat settings are a pair.
      if (key === 'allMessages' && on) p.notify.mentions = false;
      if (key === 'mentions' && on) p.notify.allMessages = false;
    });
  return (
    <Screen top={<TopBar title="Notifications" fallback="/profile" />}>
      {groups.map((g) => (
        <Group key={g.title} title={g.title}>
          {g.rows.map((r) => (
            <SwitchRow key={r.key} title={r.title} detail={r.detail} on={notify[r.key]} onChange={(on) => set(r.key, on)} />
          ))}
        </Group>
      ))}
    </Screen>
  );
}
