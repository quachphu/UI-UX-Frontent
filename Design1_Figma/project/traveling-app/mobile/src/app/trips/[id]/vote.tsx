import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { useTrip } from '@/data/selectors';
import { bringFriends } from '@/data/sample/live';
import { NotFound } from '@/features/NotFound';
import { OpenVote } from '@/features/vote/OpenVote';
import { TiedVote } from '@/features/vote/TiedVote';
import { VoteResult } from '@/features/vote/VoteResult';

/** 6.1 to 6.4. One address for the vote, whatever happened to it. */
export default function DestinationVote() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const view = useTrip(id);
  const [tripId] = useState(id);
  useEffect(() => bringFriends(tripId), [tripId]);
  if (!view?.vote) return <NotFound />;
  if (view.vote.status === 'decided') return <VoteResult view={view} vote={view.vote} />;
  if (view.vote.status === 'tied') return <TiedVote view={view} vote={view.vote} />;
  return <OpenVote view={view} vote={view.vote} />;
}
