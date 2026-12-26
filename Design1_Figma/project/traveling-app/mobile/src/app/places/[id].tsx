import { useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/buttons';
import { Group, LineCard } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { Photo } from '@/components/trip';
import { toggleSaved } from '@/data/actions';
import { photos } from '@/data/photos';
import { places } from '@/data/sample/places';
import { useStore } from '@/data/store';
import { Col } from '@/design/layout';
import { T } from '@/design/Text';
import { formatYen } from '@/domain/money';
import { NotFound } from '@/features/NotFound';
import { openInMaps } from '@/lib/maps';
import { shareText } from '@/lib/share';

/** A place that is not on a plan yet. */
export default function PlaceScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const p = places[id];
  const saved = useStore((s) => s.profile.saved.some((x) => x.id === id));
  if (!p) return <NotFound />;
  return (
    <Screen
      top={<TopBar title={p.name} subtitle={p.ja} fallback="/explore" action={{ icon: 'share-network', label: 'Share', onPress: () => void shareText(`${p.name} (${p.ja}): ${p.tagline}`) }} />}
      bottom={
        <Button
          type={saved ? 'secondary' : 'primary'}
          icon={saved ? 'heart-fill' : 'heart'}
          label={saved ? 'Saved' : 'Save'}
          onPress={() => {
            toggleSaved(id);
            toast(saved ? 'Removed from your saved places' : 'Saved. Only you can see it');
          }}
        />
      }
    >
      {p.photo && <Photo source={photos[p.photo]} height={200} />}
      <Col>
        <T v="24B">{p.name}</T>
        <T v="14R" color="textTertiary">
          {p.tagline}
        </T>
      </Col>
      <LineCard lines={[...p.facts, ...(p.priceEach && !p.facts.some((f) => f.value.includes('¥')) ? [{ label: 'Ticket', value: `${formatYen(p.priceEach)} each` }] : [])]} />
      <Group title="Why people like it">
        <T v="14R" color="textSecondary">
          {p.why}
        </T>
      </Group>
      <Button type="secondary" label="Open in Maps" icon="arrow-square-out" onPress={() => openInMaps(p.name)} />
    </Screen>
  );
}
