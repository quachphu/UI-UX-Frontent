import { useState } from 'react';
import { View } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { Button, SmallButton } from '@/components/buttons';
import { ChipPicker, Choice } from '@/components/forms';
import { ListRow } from '@/components/rows';
import { Result } from '@/components/Result';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Avatar, AvatarStack, Photo } from '@/components/trip';
import { addVoteOption, castVote, closeVote, takeBackVote } from '@/data/actions';
import { photos } from '@/data/photos';
import { destinationList, destinations } from '@/data/sample/destinations';
import type { TripView } from '@/data/selectors';
import { useData } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { formatDate } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { can } from '@/domain/roles';
import { formatMinutes } from '@/domain/schedule';
import type { Destination, Vote } from '@/domain/types';
import { tally } from '@/domain/votes';
import { go } from '@/lib/nav';
import { shareInvite } from '@/lib/share';
import { plural } from '@/lib/words';

/** 6.1, with the sheet 6.2 */
export function OpenVote({ view, vote }: { view: TripView; vote: Vote }) {
  const { c } = useTheme();
  const reduced = useReducedMotion();
  const data = useData();
  const me = useStore((s) => s.me)!;
  const { trip, people, role } = view;
  const [filter, setFilter] = useState('all');
  const [sheet, setSheet] = useState(false);
  const [adding, setAdding] = useState(false);
  const [choice, setChoice] = useState<string>();
  const rows = tally(vote, data.ballots);
  const mine = data.ballots.find((b) => b.voteId === vote.id && b.personId === me)?.optionId;
  const voted = new Set(rows.flatMap((r) => r.voters));
  const here = people.filter((p) => p.id === me || voted.has(p.id));
  const budget = trip.budgetEach;
  const shows = (d: Destination) => filter === 'all' || (filter === 'budget' ? d.priceEach <= (budget ?? Infinity) : d.tags.includes(filter));
  const visible = rows.filter((r) => destinations[r.option.id] && shows(destinations[r.option.id]!));
  const mayVote = can(role, 'vote');
  const closes = formatDate(vote.closesAt.slice(0, 10));
  const over = (d: Destination) => (budget && d.priceEach > budget ? d.priceEach - budget : 0);
  const pick = (id: string) => {
    if (id === mine) {
      setChoice(id);
      return setSheet(true);
    }
    castVote(vote.id, id);
    toast(`You voted for ${destinations[id]!.name}`);
  };
  const close = () => {
    const r = closeVote(vote.id);
    if (r === 'empty') toast('Nobody has voted yet', { problem: true });
  };
  const voteButton = (id: string) => (
    <SmallButton
      type={id === mine ? 'primary' : 'secondary'}
      icon={id === mine ? 'check' : undefined}
      label={id === mine ? 'Your vote' : 'Vote'}
      accessibilityLabel={id === mine ? `Your vote is ${destinations[id]!.name}. Change it` : `Vote for ${destinations[id]!.name}`}
      disabled={!mayVote}
      onPress={() => pick(id)}
    />
  );
  const lead = visible[0];
  return (
    <Screen
      tab="plan"
      testID="vote"
      top={<TopBar title={trip.name} subtitle="Choosing where to go" action={{ icon: 'share-network', label: 'Share the vote', onPress: () => void shareInvite(trip.name, trip.code) }} />}
      sheets={
        <>
          <Sheet open={sheet} onClose={() => setSheet(false)} title={`Your vote is ${destinations[mine ?? '']?.name ?? ''}`}>
            <T v="14R" color="textSecondary">
              You can change it until {closes}. The group sees the new vote right away.
            </T>
            {rows.map(({ option, voters }) => {
              const d = destinations[option.id];
              return (
                d && <Choice key={option.id} title={d.name} detail={`${voters.length ? plural(voters.length, 'vote') : 'No votes'}, ${formatYen(d.priceEach)} each`} selected={choice === option.id} onPress={() => setChoice(option.id)} />
              );
            })}
            <Button
              label={choice === mine ? 'Keep my vote' : `Vote for ${destinations[choice ?? '']?.name ?? ''}`}
              onPress={() => {
                if (choice && choice !== mine) {
                  castVote(vote.id, choice);
                  toast(`You voted for ${destinations[choice]!.name}`);
                }
                setSheet(false);
              }}
            />
            <Button
              type="tertiary"
              label="Remove my vote"
              onPress={() => {
                takeBackVote(vote.id);
                setSheet(false);
                toast('Your vote is removed');
              }}
            />
          </Sheet>
          <Sheet open={adding} onClose={() => setAdding(false)} title="Suggest another place" gap={4}>
            {destinationList
              .filter((d) => !vote.options.some((o) => o.id === d.id))
              .map((d) => (
                <ListRow
                  key={d.id}
                  icon="map-pin"
                  title={d.name}
                  subtitle={`${d.line}, ${formatYen(d.priceEach)} each`}
                  trailing="Add"
                  caret={false}
                  onPress={() => {
                    addVoteOption(vote.id, d.id);
                    setAdding(false);
                    toast(`${d.name} is in the vote`);
                  }}
                />
              ))}
            <Button
              type="secondary"
              icon="compass"
              label="Look in Explore"
              onPress={() => {
                setAdding(false);
                go('/explore/search');
              }}
            />
          </Sheet>
        </>
      }
    >
      <Row gap={8} p={12} style={{ borderRadius: radius.r12, backgroundColor: c.surfaceSuccessSubtle }}>
        <AvatarStack people={here.slice(0, 5)} />
        <T v="14B" color="textSuccess" style={{ flex: 1 }} accessibilityLiveRegion="polite">
          {here.length} of {people.length} are here now
        </T>
        <SmallButton type="tertiary" label="Invite" onPress={() => go(`/trips/${trip.id}/invite`)} />
      </Row>
      <Col>
        <T v="24B" accessibilityRole="header">
          {vote.question}
        </T>
        <T v="14R" color="textTertiary">
          Votes close {closes}. The place with the most votes becomes the trip.
        </T>
      </Col>
      <ChipPicker
        label="Show"
        options={[{ value: 'all', label: 'All' }, ...(budget ? [{ value: 'budget', label: `Under ${formatYen(budget)}` }] : []), { value: 'Gardens', label: 'Gardens' }, { value: 'Sea', label: 'Sea' }]}
        value={filter}
        onChange={setFilter}
      />
      {!visible.length && <T color="textSecondary">No place in this vote fits. Choose “All” to see every place.</T>}
      {visible.map(({ option, voters }) => {
        const d = destinations[option.id]!;
        const names = voters.map((v) => person(data, v));
        const extra = over(d);
        if (option.id === lead?.option.id)
          return (
            <Animated.View key={option.id} layout={reduced ? undefined : LinearTransition.duration(220)} style={{ gap: 12, padding: 8, borderRadius: radius.r16, borderWidth: 2, borderColor: c.lineDay1, backgroundColor: c.surfacePrimary }}>
              <Press scale={0.99} accessibilityLabel={`${d.name}. See details`} onPress={() => go(`/destinations/${d.id}`)} style={{ gap: 4 }}>
                <Photo source={photos[d.photo]} height={176} />
                <Col gap={4} p={8} style={{ paddingBottom: 0 }}>
                  <Row justify="space-between" gap={8}>
                    <Row gap={8}>
                      <T v="20B">{d.name}</T>
                      <T v="14M" color="textTertiary">
                        {d.ja}
                      </T>
                    </Row>
                    <T v="16B">{formatYen(d.priceEach)} each</T>
                  </Row>
                  <T v="14R" color="textSecondary">
                    {extra ? `${formatYen(extra)} over the budget` : 'Inside the budget'}, {formatMinutes(d.minutesFromTokyo)} from Tokyo by train.
                  </T>
                </Col>
              </Press>
              <Row justify="space-between" gap={8} p={8} style={{ paddingTop: 0 }}>
                <Row gap={8}>
                  <AvatarStack people={names} />
                  <T v="14B">{voters.length ? plural(voters.length, 'vote') : 'No votes yet'}</T>
                </Row>
                {voteButton(option.id)}
              </Row>
            </Animated.View>
          );
        return (
          <Animated.View key={option.id} layout={reduced ? undefined : LinearTransition.duration(220)}>
            <Result
              image={photos[d.photo]}
              name={d.name}
              ja={d.ja}
              line={extra ? `${formatYen(extra)} over the budget` : `${formatMinutes(d.minutesFromTokyo)} from Tokyo, ${d.short}`}
              tone={extra ? 'textAccent' : undefined}
              foot={
                <Row justify="space-between">
                  <T v="14B">{formatYen(d.priceEach)}</T>
                  <Row>
                    {names.map((p) => (
                      <Avatar key={p.id} person={p} size={24} />
                    ))}
                  </Row>
                </Row>
              }
              right={voteButton(option.id)}
              onPress={() => go(`/destinations/${d.id}`)}
            />
          </Animated.View>
        );
      })}
      <View style={{ height: 4 }} />
      <Button type="secondary" label="Suggest another place" icon="plus" disabled={!mayVote} onPress={() => setAdding(true)} />
      {can(role, 'changeTrip') && <Button type="tertiary" label="Close the vote now" onPress={close} />}
    </Screen>
  );
}
