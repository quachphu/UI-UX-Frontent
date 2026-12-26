import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Choice } from '@/components/forms';
import { Banner, Group, LineCard, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Avatar } from '@/components/trip';
import { openChatWith, removePerson, setProfile, setRole } from '@/data/actions';
import { openTrips, tripsWith, tripView, useData } from '@/data/selectors';
import { person, roleOf } from '@/data/state';
import { useStore } from '@/data/store';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { formatShortRange, shortMonth } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { can, canChangeRole } from '@/domain/roles';
import type { Role } from '@/domain/types';
import { NotFound } from '@/features/NotFound';
import { go, goBack } from '@/lib/nav';
import { plural } from '@/lib/words';

const roleWords: Record<Role, { name: string; does: string }> = {
  organizer: { name: 'Organizer', does: 'Changes dates, budget and people' },
  traveler: { name: 'Traveler', does: 'Adds stops, votes and splits costs' },
  guest: { name: 'Guest', does: 'Sees the plan and the chat only' },
};

/** 11.3, with the sheets 11.7 and 11.11 */
export default function PersonScreen() {
  const { id, trip: tripId } = useLocalSearchParams<{ id: string; trip?: string }>();
  const data = useData();
  const me = useStore((s) => s.me)!;
  const muted = useStore((s) => s.profile.mutedPeople.includes(id));
  const together = tripsWith(data, me, id);
  const trip = together.find((t) => t.id === tripId) ?? openTrips(data).find((t) => together.includes(t)) ?? together[0];
  const role = trip && roleOf(data, trip.id, id);
  const [sheet, setSheet] = useState<'options' | 'role' | 'remove'>();
  const [next, setNext] = useState<Role>();
  if (!trip || !role || id === me) return <NotFound />;
  const p = person(data, id);
  const boss = can(roleOf(data, trip.id, me), 'changePeople');
  const members = data.members.filter((m) => m.tripId === trip.id);
  const money = together.map((t) => ({ t, x: tripView(data, t, me).transfers.find((x) => (x.from === me && x.to === id) || (x.from === id && x.to === me)) })).filter((m) => m.x);
  const net = money.reduce((sum, m) => sum + (m.x!.to === me ? m.x!.amount : -m.x!.amount), 0);
  const chosen = next ?? role;
  const allowed = canChangeRole(members, id, chosen);
  const settle = () => {
    const first = money[0];
    if (!first) return go(`/trips/${trip.id}/budget`);
    go(first.x!.from === me ? `/settle/${id}?trip=${first.t.id}` : `/trips/${first.t.id}/budget`);
  };
  return (
    <Screen
      testID="person"
      top={<TopBar title={p.name} fallback="/chat" action={{ icon: 'dots-three', label: 'More', onPress: () => setSheet('options') }} />}
      bottom={
        <Row gap={8}>
          <Button style={{ flex: 1 }} label="Message" icon="chat-circle" onPress={() => go(`/chats/${openChatWith(id)}`)} />
          <Button style={{ flex: 1 }} type="secondary" label="Settle up" icon="currency-jpy" onPress={settle} />
        </Row>
      }
      sheets={
        <>
          <Sheet open={sheet === 'options'} onClose={() => setSheet(undefined)} title={p.name} gap={4}>
            {boss && <ListRow icon="identification-card" title="Change role" subtitle={`${roleWords[role].name} in ${trip.name}`} onPress={() => setSheet('role')} />}
            <ListRow
              icon="bell"
              title={muted ? 'Turn messages on again' : 'Mute messages'}
              subtitle={`Only from ${p.name}`}
              caret={false}
              onPress={() => {
                setProfile((x) => void (x.mutedPeople = muted ? x.mutedPeople.filter((m) => m !== id) : [...x.mutedPeople, id]));
                setSheet(undefined);
                toast(muted ? `You hear from ${p.name} again` : `${p.name} is muted`);
              }}
            />
            <ListRow
              icon="warning-circle"
              title="Report a problem"
              subtitle="We read every report"
              onPress={() => {
                setSheet(undefined);
                go(`/help/contact?about=${encodeURIComponent(`Report about ${p.name}`)}`);
              }}
            />
            {boss && <ListRow tone="error" icon="trash" title={`Remove from ${trip.name}`} subtitle="Only organizers can do this" onPress={() => setSheet('remove')} />}
          </Sheet>
          <Sheet open={sheet === 'role'} onClose={() => setSheet(undefined)} title={`Role for ${p.name}`}>
            {(Object.keys(roleWords) as Role[]).map((r) => (
              <Choice key={r} title={roleWords[r].name} detail={roleWords[r].does} selected={chosen === r} onPress={() => setNext(r)} />
            ))}
            {!allowed && <Banner kind="warning" title="A trip needs one organizer" detail="Make someone else an organizer first." />}
            <T v="14R" color="textTertiary">
              {p.name} gets a message when you change this.
            </T>
            <Button
              label="Save the role"
              disabled={chosen === role || !allowed}
              onPress={() => {
                setRole(trip.id, id, chosen);
                setSheet(undefined);
                toast(`${p.name} is ${chosen === 'organizer' ? 'an' : 'a'} ${roleWords[chosen].name.toLowerCase()} now`);
              }}
            />
            <Button
              type="tertiary"
              label="Go back"
              onPress={() => {
                setNext(undefined);
                setSheet('options');
              }}
            />
          </Sheet>
          <Sheet open={sheet === 'remove'} onClose={() => setSheet(undefined)} title={`Remove ${p.name}?`}>
            <T v="14R" color="textSecondary">
              {p.name} leaves {trip.name} and cannot see it any more. Costs that you shared stay in the budget.
            </T>
            <Button
              type="error"
              label={`Remove ${p.name}`}
              disabled={!canChangeRole(members, id, 'guest')}
              onPress={() => {
                goBack(`/trips/${trip.id}/people`);
                removePerson(trip.id, id);
                toast(`${p.name} is not on the trip any more`);
              }}
            />
            <Button type="secondary" label={`Keep ${p.name}`} onPress={() => setSheet(undefined)} />
          </Sheet>
        </>
      }
    >
      <Col gap={8} align="center" style={{ paddingVertical: 8 }}>
        <Avatar person={p} size={56} />
        <T v="24B">{p.name}</T>
        <T v="14R" color="textTertiary">
          {plural(together.length, 'trip')} together
        </T>
      </Col>
      <LineCard
        lines={[
          { label: 'Role', value: roleWords[role].name },
          { label: 'Food needs', value: p.foodNeeds.join(', ') || 'None' },
          ...(p.likes ? [{ label: 'Likes', value: p.likes }] : []),
          { label: 'Between you', value: net > 0 ? `${p.name} owes you ${formatYen(net)}` : net < 0 ? `You owe ${formatYen(-net)}` : 'You are even' },
        ]}
      />
      <Group title="Trips together">
        {together.map((t) => (
          <ListRow
            key={t.id}
            icon="suitcase-rolling"
            title={t.name}
            subtitle={t.status === 'done' ? `${shortMonth(t.start)} ${t.start.slice(0, 4)}` : `${formatShortRange(t.start, t.end)}, ${t.start.slice(0, 4)}`}
            onPress={() => go(`/trips/${t.id}`)}
          />
        ))}
      </Group>
    </Screen>
  );
}
