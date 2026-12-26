import { canChangeRole, canLeave, can } from '../roles';
import type { Ballot, Member, Vote } from '../types';
import { castBallot, removeBallots, result, tally } from '../votes';

const vote: Vote = { id: 'v', tripId: 't', kind: 'destination', question: '', multiple: false, changesPlan: true, closesAt: '', status: 'open', options: ['kanazawa', 'naoshima', 'nikko'].map((id) => ({ id, label: id })) };
const cast = (list: [string, string][]) => list.reduce<Ballot[]>((all, [p, o]) => castBallot(vote, all, p, o), []);

test('one vote for each person, and it can change', () => {
  const b = cast([
    ['mai', 'nikko'],
    ['mai', 'kanazawa'],
    ['kenji', 'kanazawa'],
  ]);
  expect(b).toHaveLength(2);
  expect(tally(vote, b)[0]).toMatchObject({ option: { id: 'kanazawa' }, voters: ['mai', 'kenji'] });
});
test('a closed vote and unknown answers do not count', () => {
  expect(castBallot({ ...vote, status: 'decided' }, [], 'mai', 'nikko')).toEqual([]);
  expect(castBallot(vote, [], 'mai', 'paris')).toEqual([]);
});
test('several answers, when the vote allows it', () => {
  const many = { ...vote, multiple: true };
  let b = castBallot(many, [], 'mai', 'nikko');
  b = castBallot(many, b, 'mai', 'kanazawa');
  expect(b).toHaveLength(2);
  expect(castBallot(many, b, 'mai', 'nikko')).toHaveLength(1);
});
test('decided, tied and empty', () => {
  expect(
    result(
      vote,
      cast([
        ['a', 'nikko'],
        ['b', 'nikko'],
        ['c', 'kanazawa'],
      ]),
    ),
  ).toMatchObject({ status: 'decided', winner: { id: 'nikko' } });
  expect(
    result(
      vote,
      cast([
        ['a', 'nikko'],
        ['c', 'kanazawa'],
      ]),
    ),
  ).toMatchObject({ status: 'tied', options: [{ id: 'kanazawa' }, { id: 'nikko' }] });
  expect(result(vote, [])).toEqual({ status: 'empty' });
  expect(removeBallots(cast([['a', 'nikko']]), 'v', 'a')).toEqual([]);
});

const m = (personId: string, role: Member['role']): Member => ({ tripId: 't', personId, role, joinedAt: '' });
test('roles', () => {
  expect(can('traveler', 'vote')).toBe(true);
  expect(can('traveler', 'changeTrip')).toBe(false);
  expect(can('guest', 'editPlan')).toBe(false);
  expect(can(undefined, 'chat')).toBe(false);
});
test('a trip always keeps an organizer', () => {
  const one = [m('kenji', 'organizer'), m('mai', 'traveler')];
  expect(canLeave(one, 'kenji')).toBe(false);
  expect(canLeave(one, 'mai')).toBe(true);
  expect(canLeave([m('kenji', 'organizer')], 'kenji')).toBe(true);
  expect(canChangeRole(one, 'kenji', 'guest')).toBe(false);
  expect(canChangeRole([...one, m('elise', 'organizer')], 'kenji', 'guest')).toBe(true);
});
