import { friendJoins } from '../actions';
import { isSample, read } from '../store';

const friends = ['kenji', 'priya', 'elise', 'tomas'];
const running = new Set<string>();

/** Sample only: the invited friends join a new trip one after the other, so there is a group to try things with. */
export function bringFriends(tripId: string) {
  const { data } = read();
  if (!isSample() || running.has(tripId) || data.members.filter((m) => m.tripId === tripId).length > friends.length) return;
  running.add(tripId);
  friends.forEach((id, i) => setTimeout(() => friendJoins(tripId, id), 900 * (i + 1)));
}
