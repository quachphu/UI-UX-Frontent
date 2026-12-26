import { Linking } from 'react-native';

import { Button } from '@/components/buttons';
import { Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { openTrips, useData } from '@/data/selectors';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { go } from '@/lib/nav';

const numbers = [
  { title: 'Ambulance and fire', detail: 'Free from any phone', number: '119', icon: 'warning-circle' },
  { title: 'Police', detail: 'Free from any phone', number: '110', icon: 'shield-check' },
  { title: 'Japan Visitor Hotline', detail: 'English, Chinese and Korean, all day', number: '050 3816 2787', icon: 'question' },
] as const;

/** 12.16 */
export default function Emergency() {
  const trip = openTrips(useData())[0];
  const call = (n: string) => Linking.openURL(`tel:${n.replaceAll(' ', '')}`).catch(() => toast(`Call ${n} from a phone`, { problem: true }));
  return (
    <Screen testID="emergency" top={<TopBar title="Emergency help" close fallback="/help" />}>
      <T v="24B" accessibilityRole="header">
        In danger? Call now
      </T>
      <Card gap={4}>
        {numbers.map((n) => (
          <ListRow key={n.number} icon={n.icon} title={n.title} subtitle={n.detail} trailing={n.number} caret={false} onPress={() => void call(n.number)} />
        ))}
      </Card>
      <Group title="Show this to someone" gap={8}>
        <Card gap={12}>
          <T v="18B">助けてください。英語を話せる人はいますか。</T>
          <T v="14R" color="textSecondary">
            Please help me. Does anyone speak English?
          </T>
        </Card>
      </Group>
      {trip && <Button type="secondary" icon="navigation-arrow" label="Tell my group where I am" onPress={() => go(`/chats/${trip.id}?share=location`)} />}
    </Screen>
  );
}
