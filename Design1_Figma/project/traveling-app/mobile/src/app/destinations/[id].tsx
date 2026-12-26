import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, RoundButton } from '@/components/buttons';
import { Choice } from '@/components/forms';
import { Group, Line, ListRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Photo } from '@/components/trip';
import { addVoteOption, setDraft, toggleSaved } from '@/data/actions';
import { photos } from '@/data/photos';
import { destinations } from '@/data/sample/destinations';
import { openTrips, useData } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Card, Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { formatShortRange } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { NotFound } from '@/features/NotFound';
import { shareText } from '@/lib/share';
import { go, goBack } from '@/lib/nav';

/** 5.6, 5.9 and 5.10, with the sheet 5.7 */
export default function DestinationScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const d = destinations[id];
  const data = useData();
  const insets = useSafeAreaInsets();
  const saved = useStore((s) => s.profile.saved.some((x) => x.id === id));
  const trips = openTrips(data);
  const voteOf = (tripId: string) => data.votes.find((v) => v.tripId === tripId && v.kind === 'destination' && v.status === 'open');
  const canAdd = trips.filter((t) => voteOf(t.id));
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(canAdd[0]?.id ?? '');
  if (!d) return <NotFound />;
  const budget = canAdd[0]?.budgetEach;
  const fit = budget ? (d.priceEach <= budget ? `It stays inside ${formatYen(budget)} each. ` : `It is ${formatYen(d.priceEach - budget)} over your ${formatYen(budget)} budget. `) : '';
  const add = () => {
    const vote = voteOf(pick);
    if (!vote) return;
    const had = vote.options.some((o) => o.id === id);
    if (!had) addVoteOption(vote.id, id);
    setOpen(false);
    go(`/trips/${pick}/vote`);
    toast(had ? `${d.name} is already in the vote` : `${d.name} is in the vote`);
  };
  const start = () => {
    setOpen(false);
    setDraft({ choosing: false, places: [id] });
    go('/trips/new/where');
  };
  return (
    <Screen
      bleed
      overlay={
        <Row justify="space-between" style={{ position: 'absolute', left: 0, right: 0, top: insets.top, padding: 16, pointerEvents: 'box-none' }}>
          <RoundButton icon="caret-left" label="Back" testID="back" onPress={() => goBack('/explore')} />
          <RoundButton icon="share-network" label="Share" onPress={() => void shareText(`${d.name} (${d.ja}): ${d.about} About ${formatYen(d.priceEach)} each for 3 days.`)} />
        </Row>
      }
      bottom={
        <Row gap={8}>
          <Button style={{ flex: 1 }} label="Add to a trip" icon="plus" onPress={() => setOpen(true)} />
          <Button
            style={{ flex: 1 }}
            type="secondary"
            label={saved ? 'Saved' : 'Save'}
            icon={saved ? 'heart-fill' : 'heart'}
            onPress={() => {
              toggleSaved(id);
              toast(saved ? 'Removed from your saved places' : 'Saved. Only you can see it');
            }}
          />
        </Row>
      }
      sheets={
        <Sheet open={open} onClose={() => setOpen(false)} title={`Add ${d.name} to a trip`}>
          {trips.map((t) => {
            const vote = voteOf(t.id);
            return (
              <Choice
                key={t.id}
                title={t.name}
                detail={vote ? (vote.options.some((o) => o.id === id) ? 'Already in the open vote' : 'Goes into the open vote') : `${formatShortRange(t.start, t.end)}, already has a place`}
                disabled={!vote}
                selected={pick === t.id}
                onPress={() => setPick(t.id)}
              />
            );
          })}
          {canAdd.length > 0 && <Button label={`Add to ${canAdd.find((t) => t.id === pick)?.name ?? 'the trip'}`} onPress={add} />}
          <Button type={canAdd.length ? 'tertiary' : 'primary'} label="Start a new trip" icon="plus" onPress={start} />
        </Sheet>
      }
    >
      <Photo source={photos[d.photo]} height={234 + insets.top} flat />
      <Col gap={16} p={16}>
        <Col>
          <T v="14B" color="textInfo">
            {d.ja}
          </T>
          <T v="24B" accessibilityRole="header">
            {d.name}
          </T>
          <T v="14R" color="textTertiary">
            {d.region}
          </T>
        </Col>
        <T>{d.about}</T>
        <Card>
          <Row justify="space-between">
            <T v="20B">About {formatYen(d.priceEach)} each</T>
            <T v="14M" color="textTertiary">
              3 days
            </T>
          </Row>
          {d.costs.map((x) => (
            <Line key={x.label} label={x.label} value={formatYen(x.amount)} />
          ))}
        </Card>
        <Group title="Do not miss">
          {d.sights.map((s) => (
            <ListRow key={s.title} icon={s.icon} title={s.title} subtitle={s.detail} />
          ))}
        </Group>
        <Group title="Why it fits your group">
          <T v="14R" color="textSecondary">
            {fit}
            {d.why}
          </T>
        </Group>
      </Col>
      <View />
    </Screen>
  );
}
