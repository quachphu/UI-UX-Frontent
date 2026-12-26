import type { IconName } from '@/design/icon-paths';

export type Id = string;
/** Whole yen. Never a decimal. */
export type Yen = number;
/** "2027-04-03" */
export type ISODate = string;
/** "08:00" */
export type Time = string;

export type Role = 'organizer' | 'traveler' | 'guest';
export type PhotoKey = 'kyoto' | 'kanazawa' | 'naoshima' | 'nikko' | 'museum' | 'coast' | 'soba';

export type Person = { id: Id; name: string; slot: number; foodNeeds: string[]; foodNote?: string; likes?: string };

export type Trip = {
  id: Id;
  code: string;
  name: string;
  ja: string;
  start: ISODate;
  end: ISODate;
  budgetEach: Yen | null;
  /** 0.8 sends one message to the group at 80 percent. */
  warnAt: number | null;
  status: 'choosing' | 'planned' | 'done';
  destinationId: Id | null;
  photo: PhotoKey;
  createdBy: Id;
};

export type Member = { tripId: Id; personId: Id; role: Role; joinedAt: string };
export type Invite = { id: Id; tripId: Id; name: string; role: Role; status: 'waiting' | 'used' | 'canceled'; createdAt: string; expiresAt: string };

export type VoteOption = { id: Id; label: string; destinationId?: Id; startsAt?: Time };
export type Vote = {
  id: Id;
  tripId: Id;
  kind: 'destination' | 'question';
  question: string;
  options: VoteOption[];
  multiple: boolean;
  changesPlan: boolean;
  /** The day whose first stop moves when the vote changes the plan. */
  dayId?: Id;
  closesAt: string;
  status: 'open' | 'decided' | 'tied';
  winnerId?: Id;
};
export type Ballot = { voteId: Id; personId: Id; optionId: Id };

export type Day = { id: Id; tripId: Id; number: number; date: ISODate; area: string; ja: string; summary: string };
export type LegMode = 'walk' | 'bus' | 'train' | 'taxi';
export type Leg = { mode: LegMode; minutes: number };
export type Stop = {
  id: Id;
  dayId: Id;
  position: number;
  placeId?: Id;
  title: string;
  startsAt: Time;
  minutes: number;
  detail: string;
  note?: { icon?: IconName; text: string; tone: 'accent' | 'success' | 'plain' };
  /** Booked and paid stops never move by themselves. */
  booked: boolean;
  /** How the group gets here from the stop before. */
  leg?: Leg;
  /** Position on the drawn map, 390 wide. */
  at: { x: number; y: number };
  visitedAt?: string;
};

export type Place = {
  id: Id;
  name: string;
  ja: string;
  tagline: string;
  photo?: PhotoKey;
  icon: IconName;
  /** Undefined means open all day. */
  opens?: Time;
  closes?: Time;
  /** 0 is Sunday. */
  closedDays?: number[];
  facts: { label: string; value: string }[];
  why: string;
  extra?: { title: string; rows: { icon: IconName; title: string; detail: string }[] };
  warning?: { title: string; detail: string };
  priceEach?: Yen;
  ticketNeeded?: boolean;
  payBy?: ISODate;
  officialUrl?: string;
  stamp?: string;
  /** Kinds of food people can eat here. */
  suits?: string[];
  kind: 'temple' | 'food' | 'shop' | 'sight' | 'travel' | 'stay';
  indoors?: boolean;
};

export type Ticket = {
  id: Id;
  stopId: Id;
  tripId: Id;
  personId: Id;
  price: Yen;
  paidBy: Id | null;
  status: 'held' | 'paid' | 'refunded';
  freeCancelUntil: ISODate;
  code: string;
  /** Payment that paid this ticket. A payment for the group has an expense with the same id. */
  payKey?: Id;
};

export type Category = 'Stay' | 'Trains' | 'Food' | 'Tickets' | 'Other';
export type Share = { personId: Id; amount: Yen };
export type Expense = { id: Id; tripId: Id; title: string; category: Category; amount: Yen; paidBy: Id; split: 'equal' | 'amount'; shares: Share[]; at: string; note?: string; receipt?: string };
export type Payment = { id: Id; tripId: Id; from: Id; to: Id; amount: Yen; method: 'card' | 'bank' | 'cash'; status: 'sent' | 'done'; at: string };

/** One payment, from the button to the result. It is saved, so an open payment is never forgotten. */
export type Checkout = {
  key: Id;
  amount: Yen;
  what: string;
  method: 'card' | 'bank';
  card?: PayCard;
  /** The form to go back to. */
  from: string;
  state: 'working' | 'unknown';
} & ({ kind: 'tickets'; stopId: Id; forIds: Id[] } | { kind: 'settle'; tripId: Id; to: Id });

export type MessageCard =
  { type: 'vote'; voteId: Id } | { type: 'stop'; stopId: Id } | { type: 'day'; dayId: Id } | { type: 'expense'; expenseId: Id } | { type: 'location'; until: string; lat: number; lng: number } | { type: 'photo'; uri: string };
export type Message = { id: Id; chatId: Id; from: Id; text?: string; card?: MessageCard; at: string; state: 'waiting' | 'sent' | 'failed' };
/** A trip chat has the id of its trip. A chat between two people has a personId. */
export type Chat = { id: Id; tripId?: Id; personId?: Id; readAt?: string; muted?: boolean };

export type Stamp = { id: Id; personId: Id; place: string; kanji: string; date: string; ink: 'shu' | 'ai' | 'matsuba'; tripId?: Id; stopId?: Id; collectedAt?: string };
export type Notice = { id: Id; title: string; detail: string; icon: IconName; href: string; at: string; read: boolean };
export type PayCard = { id: Id; brand: string; last4: string; ends: string };
export type Destination = {
  id: Id;
  name: string;
  ja: string;
  region: string;
  short: string;
  line: string;
  about: string;
  photo: PhotoKey;
  priceEach: Yen;
  costs: { label: string; amount: Yen }[];
  sights: { title: string; detail: string; icon: IconName }[];
  why: string;
  tags: string[];
  minutesFromTokyo: number;
  rain: boolean;
};
