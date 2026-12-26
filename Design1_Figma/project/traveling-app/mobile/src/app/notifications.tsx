import { Button } from '@/components/buttons';
import { EmptyState, Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { markNoticesRead } from '@/data/actions';
import { useData, useNow } from '@/data/selectors';
import { change } from '@/data/store';
import { daysBetween, formatWhen, localDate } from '@/domain/dates';
import type { Notice } from '@/domain/types';
import { go, openTab } from '@/lib/nav';
import { useStore } from '@/data/store';

/** 4.4 and 4.9 */
export default function Notifications() {
  const data = useData();
  const shift = useStore((s) => s.clockShift);
  const now = new Date(useNow().getTime() - shift);
  const notices = [...data.notices].sort((a, b) => b.at.localeCompare(a.at));
  const age = (n: Notice) => daysBetween(localDate(new Date(n.at)), localDate(now));
  const groups = [
    ['Today', notices.filter((n) => age(n) <= 0)],
    ['This week', notices.filter((n) => age(n) > 0 && age(n) < 7)],
    ['Earlier', notices.filter((n) => age(n) >= 7)],
  ] as const;
  const open = (n: Notice) => {
    change((s) => {
      const x = s.data.notices.find((y) => y.id === n.id);
      if (x) x.read = true;
    });
    go(n.href);
  };
  return (
    <Screen top={<TopBar title="Notifications" action={{ icon: 'gear', label: 'Notification settings', onPress: () => go('/profile/notifications') }} />}>
      {!notices.length && (
        <EmptyState icon="bell" title="You are up to date" text="We write here when your group votes, pays or changes the plan.">
          <Button type="secondary" label="Go to home" onPress={() => openTab('home')} />
        </EmptyState>
      )}
      {groups.map(
        ([title, list]) =>
          list.length > 0 && (
            <Group key={title} title={title}>
              {list.map((n) => (
                <ListRow key={n.id} icon={n.icon} title={n.title} subtitle={n.read ? n.detail : `New. ${n.detail}`} trailing={formatWhen(n.at, now)} caret={false} onPress={() => open(n)} />
              ))}
            </Group>
          ),
      )}
      {notices.some((n) => !n.read) && <Button type="tertiary" label="Mark all as read" onPress={markNoticesRead} />}
    </Screen>
  );
}
