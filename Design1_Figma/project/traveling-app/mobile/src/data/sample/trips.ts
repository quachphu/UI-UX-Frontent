import type { Ballot, Chat, Day, Expense, Leg, Member, Message, Notice, Payment, Stamp, Stop, Ticket, Trip, Vote } from '@/domain/types';
import { splitEqually } from '@/domain/money';
import { places } from './places';

/** Everything that belongs to one trip. The server sends the same shape for a real trip. */
export type TripBundle = {
  trip: Trip;
  members: Member[];
  days: Day[];
  stops: Stop[];
  votes: Vote[];
  ballots: Ballot[];
  tickets: Ticket[];
  expenses: Expense[];
  payments: Payment[];
  chat: Chat;
  messages: Message[];
};

const walk = (minutes: number): Leg => ({ mode: 'walk', minutes });
const bus = (minutes: number): Leg => ({ mode: 'bus', minutes });
type Row = [placeId: string | null, title: string | null, time: string, minutes: number, detail: string, x: number, y: number, leg?: Leg, more?: Partial<Stop>];

const makeStops = (dayId: string, rows: Row[]): Stop[] =>
  rows.map(([placeId, title, startsAt, minutes, detail, x, y, leg, more], i) => ({
    id: `${dayId}-${placeId ?? i + 1}`,
    dayId,
    position: i + 1,
    placeId: placeId ?? undefined,
    title: title ?? places[placeId!]!.name,
    startsAt,
    minutes,
    detail,
    booked: false,
    at: { x, y },
    leg,
    ...more,
  }));
const gate = (yen: string): Partial<Stop> => ({ note: { icon: 'ticket', text: `¥${yen} each at the gate`, tone: 'plain' } });
const pick = (n: number): Partial<Stop> => ({ note: { icon: 'fork-knife', text: `Group pick, ${n} votes`, tone: 'success' } });

const five = (me: string) => [me, 'kenji', 'priya', 'tomas', 'elise'];
const equal = (id: string, tripId: string, title: string, category: Expense['category'], amount: number, paidBy: string, at: string, me: string, note?: string): Expense => ({
  id,
  tripId,
  title,
  category,
  amount,
  paidBy,
  split: 'equal',
  shares: splitEqually(amount, five(me), paidBy),
  at,
  note,
});
const say = (id: string, chatId: string, from: string, at: string, text?: string, card?: Message['card']): Message => ({ id, chatId, from, at, text, card, state: 'sent' });
const ago = (now: Date, days: number, time: string) => {
  const d = new Date(now.getTime() - days * 86_400_000);
  const [h, m] = time.split(':').map(Number);
  d.setHours(h!, m!, 0, 0);
  return (d > now ? new Date(now.getTime() - 60_000) : d).toISOString();
};

/** A time on a later day. */
const ahead = (now: Date, days: number, time: string) => {
  const d = new Date(now.getTime() + days * 86_400_000);
  const [h, m] = time.split(':').map(Number);
  d.setHours(h!, m!, 0, 0);
  return d.toISOString();
};

export function kyotoTrip(me: string, now: Date): TripBundle {
  const id = 'kyoto-spring';
  const day = (number: number, date: string, area: string, ja: string, summary: string): Day => ({ id: `kd${number}`, tripId: id, number, date, area, ja, summary });
  const role = (personId: string, r: Member['role']): Member => ({ tripId: id, personId, role: r, joinedAt: ago(now, 6, '10:00') });
  const vote: Vote = {
    id: 'v-day2',
    tripId: id,
    kind: 'question',
    question: 'When do we start day 2?',
    multiple: false,
    changesPlan: true,
    dayId: 'kd2',
    closesAt: ahead(now, 1, '21:00'),
    status: 'open',
    options: [
      { id: 'early', label: '08:00, before the crowds', startsAt: '08:00' },
      { id: 'late', label: '10:00, slow morning', startsAt: '10:00' },
    ],
  };
  return {
    trip: { id, code: 'KY0403', name: 'Kyoto in spring', ja: '京都', start: '2027-04-03', end: '2027-04-07', budgetEach: 90_000, warnAt: 0.8, status: 'planned', destinationId: 'kyoto', photo: 'kyoto', createdBy: 'kenji' },
    members: [role(me, 'organizer'), role('kenji', 'organizer'), role('priya', 'traveler'), role('tomas', 'traveler'), role('elise', 'traveler')],
    days: [
      day(1, '2027-04-03', 'Gion', '祇園', 'Arrive, check in, kaiseki dinner'),
      day(2, '2027-04-04', 'Higashiyama', '東山', 'Temples and soba'),
      day(3, '2027-04-05', 'Arashiyama', '嵐山', 'Bamboo and a river train'),
      day(4, '2027-04-06', 'Umekoji', '梅小路', 'Railway museum and a park'),
      day(5, '2027-04-07', 'Nishiki', '錦', 'Market and the train home'),
    ],
    stops: [
      ...makeStops('kd1', [
        [null, 'Shinkansen to Kyoto', '09:00', 135, 'From Tokyo, 5 seats, 2 h 15 min', 62, 480, undefined, { booked: true, note: { icon: 'train', text: 'Paid by you, ¥70,850', tone: 'success' } }],
        [null, 'Lunch near Shijo', '12:00', 60, '四条, pick a place on the day', 62, 340, bus(20)],
        [null, 'Machiya check in', '15:00', 45, 'Bags first, 45 min', 192, 290, walk(10), { booked: true, note: { icon: 'bed', text: 'Paid by Kenji, ¥168,000', tone: 'success' } }],
        ['yasaka', null, '16:30', 45, '八坂神社, 45 min, free', 232, 214, walk(6)],
        ['kaiseki', null, '18:30', 120, 'Table for 5, 2 h', 312, 116, walk(8), { booked: true, note: { icon: 'fork-knife', text: '¥25,000 deposit paid by Priya', tone: 'success' } }],
      ]),
      ...makeStops('kd2', [
        ['kiyomizu', null, '08:00', 90, '清水寺, 90 min', 302, 374, undefined, gate('500')],
        ['sannenzaka', null, '09:40', 40, '三年坂, 40 min', 270, 292, walk(8)],
        ['soba', 'Lunch at Soba Hanare', '11:30', 60, 'Herring soba, 60 min', 206, 262, walk(12), pick(4)],
        ['kenninji', null, '13:30', 60, '建仁寺, 60 min', 178, 214, walk(15), gate('800')],
        ['pontocho', null, '18:00', 120, '先斗町, table for 5 booked', 60, 116, bus(12), { booked: true }],
      ]),
      ...makeStops('kd3', [
        ['bamboo', null, '07:30', 40, '竹林の小径, 40 min, free', 62, 116],
        ['tenryuji', null, '08:45', 75, '天龍寺, garden, 75 min', 192, 166, walk(5), gate('500')],
        ['togetsukyo', null, '10:15', 45, '渡月橋, bridge and river path, 45 min', 232, 266, walk(9)],
        ['tofu', null, '11:30', 60, 'Yudofu set, vegetarian, 60 min', 192, 345, walk(7), pick(5)],
        ['sagano', null, '13:30', 50, '嵯峨野トロッコ列車, 25 min each way', 312, 420, walk(12), { note: { icon: 'train', text: '¥880 each, book seats early', tone: 'accent' } }],
      ]),
      ...makeStops('kd4', [
        ['kissa', 'Breakfast at Kissa Umekoji', '09:00', 45, 'Coffee and egg sandwich, 45 min', 62, 116],
        ['museum', null, '10:00', 120, '京都鉄道博物館, 120 min', 192, 166, walk(4)],
        ['tonkatsu', 'Lunch at Tonkatsu Marufuku', '12:15', 60, 'Pork cutlet, 60 min', 232, 266, walk(7)],
        ['umekojipark', null, '13:30', 60, '梅小路公園, 60 min', 192, 345, walk(8)],
        ['toji', null, '15:00', 60, '東寺, 60 min', 312, 400, walk(15), gate('500')],
      ]),
      ...makeStops('kd5', [
        ['nishiki', null, '09:30', 75, '錦市場, 75 min', 192, 166, undefined, { note: { icon: 'warning-circle', text: 'Some stalls close on Wednesdays', tone: 'accent' } }],
        [null, 'Machiya check out', '11:00', 20, 'Leave the keys in the box', 62, 318, walk(12), { booked: true }],
        [null, 'Shinkansen to Tokyo', '14:00', 135, 'From Kyoto Station, 2 h 15 min', 62, 440, bus(20), { booked: true, note: { icon: 'train', text: 'Seats together, car 7', tone: 'success' } }],
      ]),
    ],
    votes: [vote],
    ballots: [
      { voteId: vote.id, personId: 'kenji', optionId: 'early' },
      { voteId: vote.id, personId: 'priya', optionId: 'early' },
      { voteId: vote.id, personId: 'tomas', optionId: 'early' },
      { voteId: vote.id, personId: 'elise', optionId: 'late' },
    ],
    tickets: five(me).map((personId) => ({
      id: `tk-museum-${personId}`,
      stopId: 'kd4-museum',
      tripId: id,
      personId,
      price: 1500,
      paidBy: personId === 'kenji' ? 'kenji' : null,
      status: personId === 'kenji' ? ('paid' as const) : ('held' as const),
      freeCancelUntil: '2027-03-30',
      code: `UMEKOJI-${personId.toUpperCase()}-0406`,
    })),
    expenses: [
      equal('e-machiya', id, 'Machiya stay, 4 nights', 'Stay', 168_000, 'kenji', ago(now, 4, '20:10'), me, 'Booking receipt | PDF, added by Kenji\n4 nights, Apr 3 to Apr 7 | Check in from 15:00'),
      equal('e-train', id, 'Shinkansen, 5 seats', 'Trains', 70_850, me, ago(now, 4, '20:30'), me),
      equal('e-kaiseki', id, 'Kaiseki deposit', 'Food', 25_000, 'priya', ago(now, 3, '19:05'), me),
      equal('e-groceries', id, 'Groceries', 'Food', 6_150, 'tomas', ago(now, 2, '18:40'), me),
    ],
    payments: [],
    chat: { id, tripId: id },
    messages: [
      say('m1', id, 'kenji', ago(now, 0, '09:12'), 'Early or late start on Sunday?'),
      say('m2', id, 'kenji', ago(now, 0, '09:13'), undefined, { type: 'vote', voteId: vote.id }),
      say('m3', id, me, ago(now, 0, '09:20'), '08:00 works for me. Soba after?'),
      say('m4', id, 'priya', ago(now, 0, '09:38'), 'Yes, I found this one'),
      say('m5', id, 'priya', ago(now, 0, '09:38'), undefined, { type: 'stop', stopId: 'kd2-soba' }),
      say('m6', id, 'kenji', ago(now, 0, '09:41'), undefined, { type: 'expense', expenseId: 'e-machiya' }),
    ],
  };
}

/** What the group spends while they travel. It is added when the sample clock jumps to April 4. */
export const onTheRoad = (me: string): Expense[] => {
  const id = 'kyoto-spring';
  const at = '2027-04-03T21:00:00.000Z';
  return [
    equal('e-return', id, 'Shinkansen home, 5 seats', 'Trains', 70_850, me, at, me),
    equal('e-dinner', id, 'Dinner in Gion', 'Food', 42_000, 'kenji', at, me),
    equal('e-kaiseki2', id, 'Kaiseki dinner', 'Food', 37_000, 'priya', at, me),
    equal('e-lunch', id, 'Lunches and coffee', 'Food', 24_650, 'tomas', at, me),
    equal('e-sweets', id, 'Sweets and snacks', 'Food', 10_000, 'elise', at, me),
  ];
};

export function nikkoTrip(me: string, now: Date): TripBundle {
  const id = 'nikko-autumn';
  const half = (amount: number) => [
    { personId: me, amount },
    { personId: 'tomas', amount },
  ];
  return {
    trip: { id, code: 'NK1114', name: 'Nikko in autumn', ja: '日光', start: '2026-11-14', end: '2026-11-15', budgetEach: 40_000, warnAt: 0.8, status: 'done', destinationId: 'nikko', photo: 'nikko', createdBy: 'tomas' },
    members: five(me).map((personId) => ({ tripId: id, personId, role: personId === 'tomas' ? 'organizer' : 'traveler', joinedAt: '2026-10-01T09:00:00.000Z' })),
    days: [],
    stops: [],
    votes: [],
    ballots: [],
    tickets: [],
    expenses: [
      { id: 'e-bus', tripId: id, title: 'Bus to Kegon Falls', category: 'Trains', amount: 2400, paidBy: 'tomas', split: 'amount', shares: half(1200), at: '2026-11-14T09:00:00.000Z' },
      { id: 'e-nikko', tripId: id, title: 'Lunch at the lake', category: 'Food', amount: 4000, paidBy: 'tomas', split: 'amount', shares: half(2000), at: '2026-11-14T12:00:00.000Z' },
    ],
    payments: [],
    chat: { id, tripId: id, readAt: now.toISOString() },
    messages: [say('n1', id, 'tomas', '2026-12-14T18:02:00.000Z', 'Tomás asked for ¥3,200')],
  };
}

export function summerTrip(me: string, now: Date): TripBundle {
  const id = 'summer-trip';
  const vote = destinationVote('v-summer', id, ['kanazawa', 'naoshima', 'nikko'], '2027-01-15T14:59:00.000Z');
  return {
    trip: { id, code: 'SU0723', name: 'Summer trip', ja: '夏', start: '2027-07-23', end: '2027-07-25', budgetEach: 80_000, warnAt: 0.8, status: 'choosing', destinationId: null, photo: 'kanazawa', createdBy: me },
    members: five(me).map((personId) => ({ tripId: id, personId, role: personId === me || personId === 'kenji' ? 'organizer' : 'traveler', joinedAt: ago(now, 5, '12:00') })),
    days: emptyDays(id, ['2027-07-23', '2027-07-24', '2027-07-25']),
    stops: [],
    tickets: [],
    expenses: [],
    payments: [],
    votes: [vote],
    ballots: [me, 'kenji', 'priya'].map((personId) => ({ voteId: vote.id, personId, optionId: 'kanazawa' })).concat({ voteId: vote.id, personId: 'elise', optionId: 'naoshima' }),
    chat: { id, tripId: id, readAt: now.toISOString() },
    messages: [
      say('s1', id, 'kenji', ago(now, 4, '10:02'), 'Where should we go in July?'),
      say('s2', id, me, ago(now, 4, '10:10'), 'I put 3 places up for a vote.'),
      say('s3', id, 'priya', ago(now, 4, '10:31'), 'Old streets and gardens for me, please.'),
    ],
  };
}

export const destinationVote = (id: string, tripId: string, ids: string[], closesAt: string): Vote => ({
  id,
  tripId,
  kind: 'destination',
  question: 'Where should we go?',
  multiple: false,
  changesPlan: true,
  closesAt,
  status: 'open',
  options: ids.map((d) => ({ id: d, label: d, destinationId: d })),
});
export const emptyDays = (tripId: string, dates: string[], area = '', ja = ''): Day[] => dates.map((date, i) => ({ id: `${tripId}-d${i + 1}`, tripId, number: i + 1, date, area, ja, summary: '' }));

/** "Suggest a day for us" in Kanazawa: 7.8. */
export const kanazawaDay = (dayId: string): Stop[] =>
  makeStops(dayId, [
    [null, 'Shinkansen to Kanazawa', '09:00', 150, 'From Tokyo, 2 h 30 min', 62, 440, undefined, { booked: true, note: { icon: 'train', text: 'Book seats by Jun 23', tone: 'accent' } }],
    ['omicho', null, '12:00', 75, '近江町市場, lunch, 75 min', 192, 240, bus(20)],
    ['kenrokuen', null, '14:00', 90, '兼六園, 90 min', 232, 180, walk(10)],
    ['higashichaya', null, '16:15', 90, 'ひがし茶屋街, 90 min', 312, 110, walk(6)],
  ]);

export const oldStamps = (me: string): Stamp[] =>
  (
    [
      ['Nikko', '日光', '2026', 'shu'],
      ['Kamakura', '鎌倉', '2025', 'ai'],
      ['Nara', '奈良', '2025', 'matsuba'],
      ['Otaru', '小樽', '2025', 'ai'],
      ['Hakone', '箱根', '2024', 'matsuba'],
      ['Himeji', '姫路', '2024', 'shu'],
    ] as const
  ).map(([place, kanji, date, ink]) => ({ id: `st-${place}`, personId: me, place, kanji, date, ink }));

export const sampleNotices = (now: Date): Notice[] => [
  { id: 'n1', title: 'Finish choosing the summer trip', detail: 'Tomás still has to vote. Closes Jan 15', icon: 'users', href: '/trips/summer-trip/vote', at: ago(now, 0, '09:12'), read: false },
  { id: 'n2', title: 'Priya shared a place', detail: 'Soba Hanare in the Kyoto chat', icon: 'chat-circle', href: '/chats/kyoto-spring', at: ago(now, 0, '08:40'), read: false },
  { id: 'n3', title: 'Kenji added an expense', detail: 'Machiya, ¥168,000 split by 5', icon: 'receipt', href: '/expenses/e-machiya', at: ago(now, 4, '20:10'), read: false },
  { id: 'n4', title: 'Tomás changed day 4', detail: 'Added Umekoji Park at 13:30', icon: 'path', href: '/trips/kyoto-spring/day/4', at: ago(now, 4, '19:00'), read: true },
  { id: 'n5', title: 'Museum tickets went on the list', detail: '¥1,500 each, due Mar 20', icon: 'ticket', href: '/stops/kd4-museum', at: ago(now, 5, '16:20'), read: true },
  { id: 'n6', title: 'Tomás asked for ¥3,200', detail: 'From your Nikko trip', icon: 'currency-jpy', href: '/settle/tomas?trip=nikko-autumn', at: '2026-12-14T18:02:00.000Z', read: true },
];

export const privateChats = (me: string, now: Date): { chats: Chat[]; messages: Message[] } => ({
  chats: [
    { id: 'dm-kenji', personId: 'kenji', readAt: now.toISOString() },
    { id: 'dm-elise', personId: 'elise', readAt: now.toISOString() },
  ],
  messages: [
    say('k1', 'dm-kenji', 'kenji', ago(now, 5, '14:00'), 'The machiya has 3 rooms. Should I book it?'),
    say('k2', 'dm-kenji', me, ago(now, 5, '14:04'), 'Yes please. I can book the train'),
    say('k3', 'dm-kenji', 'kenji', ago(now, 5, '14:06'), 'Deal. I put it in the budget'),
    say('k4', 'dm-kenji', 'kenji', ago(now, 5, '14:07'), undefined, { type: 'expense', expenseId: 'e-machiya' }),
    say('k5', 'dm-kenji', me, ago(now, 5, '14:20'), 'Perfect, seats 4A to 4E are ours'),
    say('l1', 'dm-elise', 'elise', '2026-12-18T17:30:00.000Z', 'Thanks for the vegetarian list'),
  ],
});
