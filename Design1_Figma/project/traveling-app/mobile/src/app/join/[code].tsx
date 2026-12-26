import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { Button } from '@/components/buttons';
import { EmptyState, LineCard, LoadingRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { AvatarStack, Photo } from '@/components/trip';
import type { JoinResult } from '@/data/actions';
import { findTrip, previewTrip, signInFirst, type TripPreview } from '@/data/join';
import { photos } from '@/data/photos';
import { change, useStore } from '@/data/store';
import { formatRange } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { Row } from '@/design/layout';
import { T } from '@/design/Text';
import { go, goBack, openTab, swap } from '@/lib/nav';

/** 2.1 and 2.5. An invite link opens this screen too. */
export default function Invitation() {
  const { code = '' } = useLocalSearchParams<{ code: string }>();
  const me = useStore((s) => s.me);
  const [found, setFound] = useState<{ result: JoinResult; trip?: TripPreview }>();
  const locked = signInFirst();
  useEffect(() => {
    let live = true;
    void (async () => {
      if (locked) return setFound({ result: { ok: false, reason: 'unknown' } });
      const result = await findTrip(code);
      const trip = result.ok ? await previewTrip(code) : undefined;
      if (live) setFound({ result, trip });
    })();
    return () => void (live = false);
  }, [code, locked]);
  const join = () => {
    change((s) => void (s.pendingInvite = code.toUpperCase()));
    if (me) swap('/join/joining');
    else go('/sign-up/email');
  };
  const top = <TopBar title="Invitation" close fallback={me ? '/' : '/welcome'} />;
  if (!found)
    return (
      <Screen top={top}>
        <LoadingRow />
        <LoadingRow />
      </Screen>
    );
  const { trip, result } = found;
  if (locked)
    return (
      <Screen top={top} bottom={<Button label="Continue" onPress={join} />}>
        <EmptyState icon="users" title="A friend invited you" text="Sign in with your email first. Then the trip opens by itself." />
      </Screen>
    );
  if (!trip && !result.ok && result.reason === 'offline')
    return (
      <Screen top={top}>
        <EmptyState icon="wifi-slash" title="We could not open the invite" text="Check your internet, then open the invite again. It still works." />
      </Screen>
    );
  if (!trip)
    return (
      <Screen
        top={top}
        bottom={
          <>
            <Button label="Ask for a new invite" icon="paper-plane-right" onPress={() => toast('We asked for a new invite')} />
            <Button type="tertiary" label="Go to home" onPress={() => (me ? openTab('home') : swap('/welcome'))} />
          </>
        }
      >
        <EmptyState icon="clock" title="This invite has ended" text="Invites work for 7 days. Ask your friend for a new one and it opens the trip right away." />
      </Screen>
    );
  return (
    <Screen
      top={top}
      testID="invitation"
      bottom={
        <>
          <Button label="Join the trip" onPress={join} />
          <Button type="tertiary" label="Not this time" onPress={() => goBack(me ? '/' : '/welcome')} />
        </>
      }
    >
      <Photo source={photos[trip.photo]} height={160} />
      <T v="24B">
        {trip.from} invited you to {trip.name}
      </T>
      <Row gap={12}>
        <AvatarStack people={trip.people} />
        <T v="14M">{trip.people.length} people are in</T>
      </Row>
      <LineCard
        lines={[
          { label: 'Dates', value: formatRange(trip.start, trip.end) },
          { label: 'Budget', value: trip.budgetEach ? `${formatYen(trip.budgetEach)} each` : 'Not set yet' },
          { label: 'Costs', value: 'Split equally' },
        ]}
      />
      <T v="14R" color="textTertiary">
        After you join, the plan, the votes and the costs are all here. The group sees your name, your picture and your food needs.
      </T>
    </Screen>
  );
}
