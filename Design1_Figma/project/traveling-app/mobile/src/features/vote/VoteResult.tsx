import { Button } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { AvatarStack, Photo, StampLanding } from '@/components/trip';
import { send } from '@/data/actions';
import { photos } from '@/data/photos';
import { destinations } from '@/data/sample/destinations';
import { useData, type TripView } from '@/data/selectors';
import { person } from '@/data/state';
import { Card, Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { formatRange } from '@/domain/dates';
import type { Vote } from '@/domain/types';
import { tally } from '@/domain/votes';
import { NotFound } from '@/features/NotFound';
import { isOnline } from '@/data/network';
import { go } from '@/lib/nav';
import { shareText } from '@/lib/share';
import { plural } from '@/lib/words';

/** 6.3 */
export function VoteResult({ view, vote }: { view: TripView; vote: Vote }) {
  const data = useData();
  const { trip, days } = view;
  const d = destinations[vote.winnerId ?? ''];
  if (!d) return <NotFound />;
  const rows = tally(vote, data.ballots);
  const all = rows.reduce((n, r) => n + r.voters.length, 0);
  const won = rows.find((r) => r.option.id === d.id)?.voters.length ?? 0;
  const tell = () => {
    send(trip.id, `We are going to ${d.name}! ${won} of ${all} votes.`, undefined, isOnline());
    go(`/chats/${trip.id}`);
  };
  return (
    <Screen tab="plan" testID="vote-result" top={<TopBar title={trip.name} subtitle="Vote closed" action={{ icon: 'share-network', label: 'Share the result', onPress: () => void shareText(`${trip.name}: we are going to ${d.name}!`) }} />}>
      <Photo source={photos[d.photo]} height={200} />
      <Row gap={16}>
        <Col flex={1}>
          <T v="24B" accessibilityRole="header">
            You are going to {d.name}
          </T>
          <T v="14R" color="textTertiary">
            {won} of {plural(all, 'vote')}
          </T>
        </Col>
        <StampLanding size={96} place={d.name} kanji="決" date="Decided" />
      </Row>
      <Card gap={12}>
        {rows.map((r) => (
          <Row key={r.option.id} justify="space-between" gap={8} style={{ minHeight: 32 }}>
            <T v={r.option.id === d.id ? '16B' : '16R'}>{destinations[r.option.id]?.name ?? r.option.label}</T>
            {r.voters.length ? (
              <AvatarStack people={r.voters.map((v) => person(data, v))} />
            ) : (
              <T v="14R" color="textTertiary">
                No votes
              </T>
            )}
          </Row>
        ))}
      </Card>
      <T v="14R" color="textSecondary">
        {formatRange(trip.start, trip.end)}. We made {plural(days.length, 'empty day')} for you.
      </T>
      <Button label="Plan day 1" onPress={() => go(`/trips/${trip.id}/day/1`)} />
      <Button type="secondary" label="Tell the group in chat" icon="chat-circle" onPress={tell} />
    </Screen>
  );
}
