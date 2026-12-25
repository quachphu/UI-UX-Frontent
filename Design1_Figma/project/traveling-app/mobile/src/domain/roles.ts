import type { Id, Member, Role } from './types';

export type Action = 'editPlan' | 'vote' | 'splitCosts' | 'chat' | 'changeTrip' | 'changePeople';
const allowed: Record<Role, readonly Action[]> = {
  organizer: ['editPlan', 'vote', 'splitCosts', 'chat', 'changeTrip', 'changePeople'],
  traveler: ['editPlan', 'vote', 'splitCosts', 'chat'],
  guest: [],
};

export const can = (role: Role | undefined, action: Action) => !!role && allowed[role].includes(action);

const isLastOrganizer = (members: readonly Member[], personId: Id) => {
  const all = members.filter((m) => m.role === 'organizer');
  return all.length === 1 && all[0]!.personId === personId;
};

/** A trip always keeps one organizer. */
export const canChangeRole = (members: readonly Member[], personId: Id, next: Role) => next === 'organizer' || !isLastOrganizer(members, personId);
export const canLeave = (members: readonly Member[], personId: Id) => members.length === 1 || !isLastOrganizer(members, personId);
