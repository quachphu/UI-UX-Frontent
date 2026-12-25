import type { Ballot, Id, Vote, VoteOption } from './types';

export type Tally = { option: VoteOption; voters: Id[] };

/** Options with their voters, most votes first. The order of the list breaks equal counts, so rows do not jump around. */
export function tally(vote: Vote, ballots: readonly Ballot[]): Tally[] {
  const mine = ballots.filter((b) => b.voteId === vote.id);
  return vote.options
    .map((option, i) => ({ option, i, voters: mine.filter((b) => b.optionId === option.id).map((b) => b.personId) }))
    .sort((a, b) => b.voters.length - a.voters.length || a.i - b.i)
    .map(({ option, voters }) => ({ option, voters }));
}

/** One vote for each person, or several when the vote allows it. Voting for the same answer again takes it back in a "several" vote. */
export function castBallot(vote: Vote, ballots: readonly Ballot[], personId: Id, optionId: Id): Ballot[] {
  if (vote.status !== 'open' || !vote.options.some((o) => o.id === optionId)) return [...ballots];
  const mine = (b: Ballot) => b.voteId === vote.id && b.personId === personId;
  if (vote.multiple) {
    const had = ballots.some((b) => mine(b) && b.optionId === optionId);
    const rest = ballots.filter((b) => !(mine(b) && b.optionId === optionId));
    return had ? rest : [...rest, { voteId: vote.id, personId, optionId }];
  }
  return [...ballots.filter((b) => !mine(b)), { voteId: vote.id, personId, optionId }];
}

export const removeBallots = (ballots: readonly Ballot[], voteId: Id, personId: Id) => ballots.filter((b) => !(b.voteId === voteId && b.personId === personId));

export type VoteResult = { status: 'decided'; winner: VoteOption } | { status: 'tied'; options: VoteOption[] } | { status: 'empty' };

export function result(vote: Vote, ballots: readonly Ballot[]): VoteResult {
  const rows = tally(vote, ballots);
  const top = rows[0]?.voters.length ?? 0;
  if (!top) return { status: 'empty' };
  const best = rows.filter((r) => r.voters.length === top).map((r) => r.option);
  return best.length === 1 ? { status: 'decided', winner: best[0]! } : { status: 'tied', options: best };
}
