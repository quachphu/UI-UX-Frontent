import { Button } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { finishOnboarding } from '@/data/actions';
import { read } from '@/data/store';
import { Icon, type IconName } from '@/design/Icon';
import { Card, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { askForNotifications } from '@/features/reminders';
import { swap } from '@/lib/nav';

const examples: [IconName, string][] = [
  ['train', 'Your train leaves in 30 minutes'],
  ['users', 'The group moved lunch to 11:50'],
  ['ticket', 'Museum tickets are due in 3 days'],
];

/** 1.7 */
export default function Notifications() {
  const done = async (ask: boolean) => {
    if (ask) await askForNotifications();
    finishOnboarding();
    swap(read().pendingInvite ? '/join/joining' : '/');
  };
  return (
    <Screen
      top={<TopBar title="About you" subtitle="Step 3 of 3" />}
      bottom={
        <>
          <Button label="Turn on notifications" onPress={() => void done(true)} />
          <Button type="tertiary" label="Not now" onPress={() => void done(false)} />
        </>
      }
    >
      <T v="24B">Know when the plan changes</T>
      <T color="textSecondary">We only write to you about your own trips.</T>
      <Card gap={12}>
        {examples.map(([icon, text]) => (
          <Row key={text} gap={12}>
            <Icon name={icon} size={20} color="iconInfo" />
            <T v="14M" style={{ flex: 1 }}>
              {text}
            </T>
          </Row>
        ))}
      </Card>
      <T v="14R" color="textTertiary">
        You can change each kind later in your profile.
      </T>
    </Screen>
  );
}
