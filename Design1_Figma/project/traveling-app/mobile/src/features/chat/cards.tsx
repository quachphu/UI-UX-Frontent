import { View, Platform } from 'react-native';

import { SmallButton } from '@/components/buttons';
import { FileImage } from '@/components/FileImage';
import { Avatar, Photo } from '@/components/trip';
import { castVote } from '@/data/actions';
import { photos } from '@/data/photos';
import { placeOf, useData, useNow } from '@/data/selectors';
import { person, roleOf, type Data } from '@/data/state';
import { useStore } from '@/data/store';
import { Icon, type IconName } from '@/design/Icon';
import { Card, Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { formatDate, localDate, localTime } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { can } from '@/domain/roles';
import type { Id, Message, MessageCard, Vote } from '@/domain/types';
import { tally } from '@/domain/votes';
import { openLink } from '@/lib/maps';
import { go } from '@/lib/nav';

const box = { padding: 12, gap: 12, borderWidth: 1 } as const;

/** 10.2: vote inside the chat. A tap on an answer is a vote. */
function VoteCard({ vote }: { vote: Vote }) {
  const { c } = useTheme();
  const data = useData();
  const now = useNow();
  const me = useStore((s) => s.me)!;
  if (vote.kind === 'destination')
    return (
      <Card style={[box, { borderColor: c.borderSecondary }]}>
        <T v="16B">{vote.question}</T>
        <SmallButton label="Open the vote" onPress={() => go(`/trips/${vote.tripId}/vote`)} />
      </Card>
    );
  const rows = tally(vote, data.ballots);
  const all = Math.max(1, new Set(rows.flatMap((r) => r.voters)).size);
  const open = vote.status === 'open';
  const may = open && can(roleOf(data, vote.tripId, me), 'vote');
  const mine = rows.filter((r) => r.voters.includes(me)).map((r) => r.option.label.split(',')[0]);
  const winner = vote.options.find((o) => o.id === vote.winnerId);
  const closes = new Date(vote.closesAt);
  const soon = localDate(closes) === localDate(now) ? `at ${localTime(closes)}` : `on ${formatDate(localDate(closes))}`;
  const state =
    vote.status === 'tied' ? 'It is a tie. Talk about it here' : winner ? `Decided: ${winner.label}` : !open ? 'Closed without votes' : closes.getTime() - now.getTime() > 20 * 86_400_000 ? 'Closes when all voted' : `Closes ${soon}`;
  return (
    <Card style={[box, { borderColor: c.borderSecondary }]}>
      <T v="16B">{vote.question}</T>
      {rows.map(({ option, voters }) => {
        const on = voters.includes(me);
        const best = winner?.id === option.id;
        return (
          <Press
            key={option.id}
            scale={0.99}
            disabled={!may}
            onPress={() => castVote(vote.id, option.id)}
            accessibilityRole={vote.multiple ? 'checkbox' : 'radio'}
            accessibilityLabel={`${option.label}, ${voters.length} votes`}
            accessibilityState={{ checked: on }}
            style={{ gap: 4, minHeight: 44, justifyContent: 'center' }}
          >
            <Row justify="space-between" gap={8}>
              <T v={on || best ? '14B' : '14R'} style={{ flex: 1 }}>
                {option.label}
              </T>
              <Row>
                {voters.slice(0, 6).map((id, i) => (
                  <View key={id} style={{ marginLeft: i ? -8 : 0 }}>
                    <Avatar person={person(data, id)} size={24} />
                  </View>
                ))}
              </Row>
            </Row>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: c.surfaceSecondaryHover, overflow: 'hidden' }}>
              <View style={{ height: 8, width: `${(voters.length / all) * 100}%`, borderRadius: 4, backgroundColor: on || best ? c.actionPrimary : c.surfaceTertiaryHover }} />
            </View>
          </Press>
        );
      })}
      <T v="12R" color="textTertiary">
        {[mine.length ? `You voted for ${mine.join(' and ')}` : may ? 'Tap an answer to vote' : '', state].filter(Boolean).join('. ')}
      </T>
    </Card>
  );
}

function LinkCard({ icon, title, detail, onPress }: { icon: IconName; title: string; detail: string; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Press
      scale={0.99}
      disabled={!onPress}
      onPress={onPress}
      accessibilityLabel={`${title}. ${detail}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.r16, borderWidth: 1, borderColor: c.borderSecondary, backgroundColor: c.surfacePrimary }}
    >
      <Icon name={icon} color="iconInfo" />
      <Col flex={1}>
        <T v="14B">{title}</T>
        <T v="14R" color="textTertiary">
          {detail}
        </T>
      </Col>
      {onPress && <Icon name="caret-right" size={16} color="iconSubtle" />}
    </Press>
  );
}

export function CardView({ card, from }: { card: MessageCard; from: Id }) {
  const { c } = useTheme();
  const data = useData();
  const now = useNow();
  const me = useStore((s) => s.me)!;
  const name = from === me ? 'You' : person(data, from).name;
  if (card.type === 'vote') {
    const vote = data.votes.find((v) => v.id === card.voteId);
    return vote ? <VoteCard vote={vote} /> : <LinkCard icon="users" title="This vote is gone" detail="Someone removed it" />;
  }
  if (card.type === 'stop') {
    const stop = data.stops.find((s) => s.id === card.stopId);
    const day = data.days.find((d) => d.id === stop?.dayId);
    const p = placeOf(stop);
    if (!stop || !day) return <LinkCard icon="map-pin" title="This stop is gone" detail="It is not on the plan any more" />;
    const price = p?.facts
      .find((f) => f.value.includes('¥'))
      ?.value.replace('About ', '')
      .replace(' each', '');
    return (
      <Card style={[box, { borderColor: c.borderSecondary }]}>
        <Row gap={12}>
          {p?.photo && <Photo source={photos[p.photo]} square={72} />}
          <Col gap={2} flex={1}>
            <T v="16B">{p?.name ?? stop.title}</T>
            <T v="14R" color="textTertiary">
              {p?.id === 'soba' ? `Herring soba, ${price}` : (p?.tagline ?? stop.detail)}
            </T>
            <T v="12B" color="textAccent">
              Day {day.number}, stop {stop.position}
            </T>
          </Col>
        </Row>
        <SmallButton label={p?.ticketNeeded ? 'See the ticket' : 'See it on the route'} onPress={() => go(p?.ticketNeeded ? `/stops/${stop.id}` : `/trips/${day.tripId}/day/${day.number}?map=1`)} />
      </Card>
    );
  }
  if (card.type === 'day') {
    const day = data.days.find((d) => d.id === card.dayId);
    const n = data.stops.filter((s) => s.dayId === card.dayId).length;
    return day ? (
      <LinkCard icon="path" title={`Day ${day.number}${day.area ? ` in ${day.area}` : ''}`} detail={`${formatDate(day.date)}, ${n} ${n === 1 ? 'stop' : 'stops'}`} onPress={() => go(`/trips/${day.tripId}/day/${day.number}`)} />
    ) : null;
  }
  if (card.type === 'expense') {
    const e = data.expenses.find((x) => x.id === card.expenseId);
    if (!e) return <LinkCard icon="receipt" title="This expense is gone" detail="Someone deleted it" />;
    const share = e.shares.find((s) => s.personId === me)?.amount;
    return (
      <LinkCard
        icon="receipt"
        title={`${e.paidBy === me ? 'You' : person(data, e.paidBy).name} paid ${formatYen(e.amount)} for ${e.id === 'e-machiya' ? 'the machiya' : e.title}`}
        detail={share ? `Your share is ${formatYen(share)}` : 'You are not part of this'}
        onPress={() => go(`/expenses/${e.id}`)}
      />
    );
  }
  if (card.type === 'photo')
    return <FileImage uri={card.uri} accessibilityLabel={`Photo from ${name}`} contentFit="cover" style={{ width: '100%', maxWidth: 280, height: 210, borderRadius: radius.r16, backgroundColor: c.surfaceSecondaryHover }} />;
  const until = new Date(card.until);
  const on = until > now;
  const place = `${card.lat},${card.lng}`;
  return (
    <LinkCard
      icon="navigation-arrow"
      title={on ? `${name === 'You' ? 'You share' : `${name} shares`} a location` : 'The location is not shared any more'}
      detail={on ? `Until ${localTime(until)}` : 'It stopped by itself'}
      onPress={on ? () => openLink(Platform.OS === 'ios' ? `https://maps.apple.com/?q=${encodeURIComponent(name)}&ll=${place}` : `https://www.google.com/maps/search/?api=1&query=${place}`) : undefined}
    />
  );
}

/** One line for the list of chats. */
export function preview(data: Data, m: Message | undefined, me: Id, two: boolean): string {
  if (!m) return 'Say hello';
  const cards: Record<MessageCard['type'], string> = { vote: 'started a vote', stop: 'shared a place', day: 'shared a day', expense: 'shared an expense', photo: 'sent a photo', location: 'shared a location' };
  const name = m.from === me ? 'You' : person(data, m.from).name;
  if (m.card) return `${name} ${cards[m.card.type]}`;
  return two && m.from !== me ? (m.text ?? '') : `${name}: ${m.text ?? ''}`;
}
