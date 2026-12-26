import { useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { setTryOffline, useTryOffline } from '@/data/network';
import { openTrips, useData } from '@/data/selectors';
import { Card, Col } from '@/design/layout';
import { T } from '@/design/Text';
import { topics } from '@/features/profile/help';
import { NotFound } from '@/features/NotFound';
import { go, openTab } from '@/lib/nav';

/** 12.21 to 12.24 */
export default function HelpTopic() {
  const { topic: id } = useLocalSearchParams<{ topic: string }>();
  const data = useData();
  const off = useTryOffline();
  const t = topics.find((x) => x.id === id);
  if (!t) return <NotFound />;
  const trip = openTrips(data)[0]?.id;
  const to = () => {
    if (t.action.to === 'cards') return go('/profile/cards');
    if (!trip) return openTab('plan');
    go(`/trips/${trip}/${t.action.to}`);
  };
  return (
    <Screen
      top={<TopBar title="Help" fallback="/help" />}
      bottom={
        <>
          <Button type="secondary" label={t.action.label} icon={t.action.icon} onPress={to} />
          {t.id === 'offline' ? (
            <Button
              type="tertiary"
              label={off ? 'Use the internet again' : 'Try it without internet'}
              onPress={() => {
                setTryOffline(!off);
                openTab('home');
                toast(off ? 'You are back online' : 'The app now acts as if there is no internet');
              }}
            />
          ) : (
            <Button type="tertiary" label="Write to support" onPress={() => go('/help/contact')} />
          )}
        </>
      }
    >
      <Col gap={4}>
        <T v="24B" accessibilityRole="header">
          {t.title}
        </T>
        <T color="textSecondary">{t.lead}</T>
      </Col>
      {t.parts.map((p) => (
        <Card key={p.title} gap={4}>
          <T v="16B">{p.title}</T>
          <T v="14R" color="textSecondary">
            {p.text}
          </T>
        </Card>
      ))}
    </Screen>
  );
}
