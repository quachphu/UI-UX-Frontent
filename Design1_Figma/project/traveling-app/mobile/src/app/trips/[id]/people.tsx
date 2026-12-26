import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, SmallButton } from '@/components/buttons';
import { Banner, Group, PersonRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { cancelInvite } from '@/data/actions';
import { useData, useNow, useTrip } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Icon } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { daysBetween, localDate } from '@/domain/dates';
import { can } from '@/domain/roles';
import type { Invite, Person, Role } from '@/domain/types';
import { NotFound } from '@/features/NotFound';
import { go } from '@/lib/nav';

/** 11.2, with the sheet 11.4 */
export default function People() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const today = localDate(useNow());
  const me = useStore((s) => s.me)!;
  const [gone, setGone] = useState<Invite>();
  const [open, setOpen] = useState(false);
  if (!view) return <NotFound />;
  const { trip, people } = view;
  const members = data.members.filter((m) => m.tripId === id);
  const as = (role: Role) => people.filter((p) => members.find((m) => m.personId === p.id)?.role === role);
  const waiting = data.invites.filter((i) => i.tripId === id && i.status === 'waiting');
  const boss = can(view.role, 'changePeople');
  const line = (p: Person, role: Role) => {
    const does = role === 'organizer' ? (p.id === trip.createdBy ? 'Started the trip' : 'Can change dates and budget') : role === 'traveler' ? 'can edit the plan' : 'can see the plan';
    const text = role !== 'organizer' && p.foodNeeds[0] ? `${p.foodNeeds[0]}, ${does}` : does;
    return text[0]!.toUpperCase() + text.slice(1);
  };
  const rows = (role: Role) =>
    as(role).map((p) => (
      <PersonRow
        key={p.id}
        person={p}
        title={p.id === me ? 'You' : p.name}
        detail={line(p, role)}
        right={p.id === me ? undefined : <Icon name="caret-right" size={16} color="iconSubtle" />}
        onPress={p.id === me ? () => go('/profile/personal') : () => go(`/people/${p.id}?trip=${id}`)}
      />
    ));
  const since = (i: Invite) => {
    const n = daysBetween(localDate(new Date(i.createdAt)), today);
    return n <= 0 ? 'Invited today' : n === 1 ? 'Invited yesterday' : `Invited ${n} days ago`;
  };
  return (
    <Screen
      testID="people"
      top={<TopBar title="People" subtitle={trip.name} fallback={`/trips/${id}`} action={{ icon: 'user-plus', label: 'Add people', onPress: () => go(`/trips/${id}/invite`) }} />}
      sheets={
        <Sheet open={open} onClose={() => setOpen(false)} title={`Remove ${gone?.name ?? ''}?`}>
          <T v="14R" color="textSecondary">
            Their invite stops working and they are not told. You can invite them again any time.
          </T>
          <Button
            type="error"
            label={`Remove ${gone?.name ?? ''}`}
            onPress={() => {
              if (gone) cancelInvite(gone.id);
              setOpen(false);
              toast(`${gone?.name ?? 'The person'} is not invited any more`);
            }}
          />
          <Button type="secondary" label="Keep the invite" onPress={() => setOpen(false)} />
        </Sheet>
      }
    >
      <Group title="Organizers">{rows('organizer')}</Group>
      {as('traveler').length > 0 && <Group title="Travelers">{rows('traveler')}</Group>}
      {as('guest').length > 0 && <Group title="Guests">{rows('guest')}</Group>}
      {waiting.length > 0 && (
        <Group title="Waiting">
          {waiting.map((i) => (
            <Row key={i.id} gap={12} style={{ minHeight: 56 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.surfaceInfoSubtle, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="envelope-simple" size={20} color="iconInfo" />
              </View>
              <Col flex={1}>
                <T v="16B">{i.name}</T>
                <T v="14R" color="textTertiary">
                  {since(i)}
                </T>
              </Col>
              {boss && (
                <SmallButton
                  type="tertiary"
                  label="Cancel"
                  accessibilityLabel={`Cancel the invite for ${i.name}`}
                  onPress={() => {
                    setGone(i);
                    setOpen(true);
                  }}
                />
              )}
            </Row>
          ))}
        </Group>
      )}
      <Banner kind="info" title="Organizers and travelers" detail="Organizers change dates, budget and people. Everyone can add stops, vote and split costs." />
    </Screen>
  );
}
