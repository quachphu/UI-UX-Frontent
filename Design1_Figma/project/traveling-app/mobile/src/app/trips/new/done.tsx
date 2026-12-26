import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, SmallButton, IconButton } from '@/components/buttons';
import { Group, PersonRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { QrSheet } from '@/components/Qr';
import { StampLanding } from '@/components/trip';
import { invite } from '@/data/actions';
import { friends } from '@/data/sample/people';
import { useData, useTrip } from '@/data/selectors';
import { isSample } from '@/data/store';
import { Card, Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { formatDate, formatStampDate } from '@/domain/dates';
import { copy, inviteLink, shareInvite } from '@/lib/share';
import { openTab, swap } from '@/lib/nav';

const before = [
  ['kenji', '2 trips together'],
  ['priya', '1 trip together'],
  ['tomas', '1 trip together'],
] as const;

/** 3.5 */
export default function Done() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const data = useData();
  const [qr, setQr] = useState(false);
  if (!view) return null;
  const { trip, vote } = view;
  const invited = (name: string) => data.invites.some((i) => i.tripId === trip.id && i.name === name) || view.people.some((p) => p.name === name);
  return (
    <Screen
      top={<TopBar title={trip.name} close onBack={() => openTab('home')} />}
      bottom={<Button label={vote ? 'Open the vote' : 'Plan day 1'} onPress={() => swap(vote ? `/trips/${trip.id}/vote` : `/trips/${trip.id}/day/1`)} />}
      sheets={<QrSheet open={qr} onClose={() => setQr(false)} code={trip.code} name={trip.name} />}
    >
      <Col gap={12} align="center" style={{ paddingVertical: 8 }}>
        <StampLanding size={112} ink="ai" place={trip.name.split(' ')[0]!} kanji={trip.ja} date={formatStampDate(trip.start)} />
        <T v="24B">Your trip is ready</T>
        <T color="textSecondary" center>
          Now bring your people.{vote ? ` Votes close ${formatDate(vote.closesAt.slice(0, 10))}.` : ''}
        </T>
      </Col>
      <Card gap={12}>
        <Row justify="space-between">
          <Col>
            <T v="14R" color="textTertiary">
              Trip code
            </T>
            <T v="24B" selectable>
              {trip.code}
            </T>
          </Col>
          <IconButton icon="qr-code" label="Show the code as a picture" size={32} onPress={() => setQr(true)} />
        </Row>
        <Row gap={8}>
          <SmallButton label="Copy link" icon="copy" onPress={() => void copy(inviteLink(trip.code))} />
          <SmallButton label="Share" icon="share-network" onPress={() => void shareInvite(trip.name, trip.code)} />
        </Row>
      </Card>
      {isSample() && (
        <Group title="Traveled with you before">
          {before.map(([fid, detail]) => {
            const p = friends[fid]!;
            const done = invited(p.name);
            return (
              <PersonRow
                key={fid}
                person={p}
                detail={detail}
                right={<SmallButton type={done ? 'tertiary' : 'secondary'} icon={done ? 'check' : undefined} label={done ? 'Invited' : 'Invite'} disabled={done} onPress={() => invite(trip.id, p.name, 'traveler')} />}
              />
            );
          })}
        </Group>
      )}
    </Screen>
  );
}
