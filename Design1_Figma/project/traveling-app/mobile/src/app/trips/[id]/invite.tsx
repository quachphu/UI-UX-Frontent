import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { Button, SmallButton } from '@/components/buttons';
import { ChipPicker } from '@/components/forms';
import { Qr, QrSheet } from '@/components/Qr';
import { EmptyState, Group, ListRow, PersonRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { friendJoins, invite } from '@/data/actions';
import { friends } from '@/data/sample/people';
import { tripsWith, useData, useTrip } from '@/data/selectors';
import { person } from '@/data/state';
import { isSample, read, useStore } from '@/data/store';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { dayOfMonth, shortMonth } from '@/domain/dates';
import { can } from '@/domain/roles';
import type { Person, Role } from '@/domain/types';
import { NotFound } from '@/features/NotFound';
import { copy, inviteLink, shareInvite } from '@/lib/share';
import { plural } from '@/lib/words';

const roles: { value: Role; label: string }[] = [
  { value: 'traveler', label: 'Edit and vote' },
  { value: 'guest', label: 'Just look' },
];
const old: Record<string, string> = { noor: 'Went to Hakone with you', daniel: 'Went to Nara with you', yuki: 'Went to Yokohama with you' };

/** 11.1, with the sheet 11.10 */
export default function AddPeople() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const me = useStore((s) => s.me)!;
  const [role, setRole] = useState<Role>('traveler');
  const [sheet, setSheet] = useState<'share' | 'qr'>();
  if (!view) return <NotFound />;
  const { trip, people } = view;
  if (!can(view.role, 'chat'))
    return (
      <Screen top={<TopBar title="Add people" close fallback={`/trips/${id}`} />}>
        <EmptyState icon="users" title="Ask an organizer" text="Guests can see the plan. Organizers and travelers can invite people." />
      </Screen>
    );
  const inTrip = new Set(people.map((p) => p.id));
  const known = [...new Set(data.members.map((m) => m.personId))].filter((x) => x !== me && !inTrip.has(x)).map((x) => person(data, x));
  const past = isSample() ? Object.keys(old).map((x) => friends[x]!) : [];
  const list = [...known, ...past.filter((p) => !inTrip.has(p.id) && !known.some((k) => k.id === p.id))];
  const add = (p: Person) => {
    invite(id, p.name, role);
    toast(`${p.name} is invited`);
    if (!isSample() || p.id === 'yuki') return;
    setTimeout(() => {
      if (!read().data.invites.some((i) => i.tripId === id && i.name === p.name && i.status === 'waiting')) return;
      friendJoins(id, p.id);
      toast(`${p.name} joined ${trip.name}`);
    }, 3500);
  };
  const mail = () => {
    setSheet(undefined);
    const body = `Join "${trip.name}" on Tomotabi.\n\nCode: ${trip.code}\n${inviteLink(trip.code)}`;
    Linking.openURL(`mailto:?subject=${encodeURIComponent(`Come with us: ${trip.name}`)}&body=${encodeURIComponent(body)}`).catch(() => toast('We could not open your mail', { problem: true }));
  };
  return (
    <Screen
      testID="invite"
      gap={24}
      top={<TopBar title="Add people" close fallback={`/trips/${id}`} />}
      sheets={
        <>
          <Sheet open={sheet === 'share'} onClose={() => setSheet(undefined)} title="Invite friends" gap={4}>
            <ListRow
              icon="copy"
              title="Copy the link"
              subtitle="Send it anywhere"
              onPress={() => {
                setSheet(undefined);
                void copy(inviteLink(trip.code));
              }}
            />
            <ListRow
              icon="chat-circle"
              title="Send in a message"
              subtitle="From your phone"
              onPress={() => {
                setSheet(undefined);
                void shareInvite(trip.name, trip.code);
              }}
            />
            <ListRow icon="envelope-simple" title="Send by email" subtitle="We write the message for you" onPress={mail} />
            <ListRow icon="qr-code" title="Show the code" subtitle="For someone next to you" onPress={() => setSheet('qr')} />
          </Sheet>
          <QrSheet open={sheet === 'qr'} onClose={() => setSheet(undefined)} code={trip.code} name={trip.name} />
        </>
      }
    >
      <View style={{ borderRadius: radius.r16, overflow: 'hidden', borderWidth: 1, borderColor: c.borderSecondary, backgroundColor: c.surfacePrimary }}>
        <Col gap={12} p={16} align="center">
          <T v="18B" center>
            Scan to join {trip.name}
          </T>
          <Qr text={inviteLink(trip.code)} size={184} label={`QR code for ${trip.name}`} />
          <T v="14R" color="textTertiary">
            or type this trip code
          </T>
          <Row gap={8} accessible accessibilityLabel={`Trip code ${trip.code.split('').join(' ')}`}>
            {trip.code.split('').map((x, i) => (
              <View key={i} style={{ width: 40, height: 48, borderRadius: radius.r8, borderWidth: 1, borderColor: c.borderSecondary, backgroundColor: c.surfaceCanvas, alignItems: 'center', justifyContent: 'center' }}>
                <T v="20B" accessibilityRole="none" maxFontSizeMultiplier={1.2}>
                  {x}
                </T>
              </View>
            ))}
          </Row>
        </Col>
        <Row justify="center" p={12} style={{ backgroundColor: c.lineDay1Band }}>
          <T v="14B" tint="#FFFFFF">
            The code works until {shortMonth(trip.end)} {dayOfMonth(trip.end)}
          </T>
        </Row>
      </View>
      <Button label="Share invite link" icon="link" onPress={() => setSheet('share')} />
      <Group title="New people can" gap={8}>
        <ChipPicker label="New people can" wrap options={roles} value={role} onChange={setRole} />
      </Group>
      {list.length > 0 && (
        <Group title="Your friends">
          {list.map((p) => {
            const open = data.invites.find((i) => i.tripId === id && i.name === p.name && i.status === 'waiting');
            const n = tripsWith(data, me, p.id).length;
            return (
              <PersonRow
                key={p.id}
                person={p}
                detail={open ? 'Invited, not here yet' : n ? `${plural(n, 'trip')} together` : (old[p.id] ?? '')}
                right={<SmallButton type={open ? 'tertiary' : 'secondary'} label={open ? 'Invited' : 'Add'} accessibilityLabel={`${open ? 'Invited' : 'Add'} ${p.name}`} disabled={!!open} onPress={() => add(p)} />}
              />
            );
          })}
        </Group>
      )}
    </Screen>
  );
}
