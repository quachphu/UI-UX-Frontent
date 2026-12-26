import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Day, Stop } from '@/domain/types';
import { leaveBy } from '@/domain/schedule';
import { report } from '@/lib/report';

export async function askForNotifications(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const now = await Notifications.getPermissionsAsync();
    return now.granted || (await Notifications.requestPermissionsAsync()).granted;
  } catch (e) {
    report(e);
    return false;
  }
}

/** Plans one reminder on this phone for each stop, at the time to leave. Old ones for the trip are replaced. */
export async function planLeaveReminders(tripId: string, days: Day[], stopsOf: (dayId: string) => Stop[], now: Date): Promise<number> {
  if (Platform.OS === 'web' || !(await askForNotifications())) return 0;
  const old = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(old.filter((n) => n.content.data?.tripId === tripId).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
  let count = 0;
  for (const day of days)
    for (const stop of stopsOf(day.id)) {
      const date = new Date(`${day.date}T${leaveBy(stop)}:00`);
      // iOS keeps at most 64 planned messages for an app.
      if (date <= now || count >= 40) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: `Next is ${stop.title}`, body: `Leave now to be there at ${stop.startsAt}.`, data: { tripId, href: `/stops/${stop.id}` } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
      });
      count++;
    }
  return count;
}
