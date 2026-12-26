import type { Destination } from '@/domain/types';

/** Sample destinations. Prices are invented for the design. */
const list: Destination[] = [
  {
    id: 'kanazawa',
    name: 'Kanazawa',
    ja: '金沢',
    region: 'Ishikawa, 2 h 30 min from Tokyo by Shinkansen',
    short: 'gardens and old streets',
    line: 'Kenrokuen garden, old tea houses',
    photo: 'kanazawa',
    priceEach: 72_000,
    minutesFromTokyo: 150,
    rain: true,
    tags: ['Gardens', 'Food', 'Art'],
    about: 'A castle town with one of Japan’s best known gardens, streets of old tea houses and a covered market full of seafood.',
    costs: [
      { label: 'Trains', amount: 28_000 },
      { label: 'Stay, 2 nights', amount: 24_000 },
      { label: 'Food', amount: 15_000 },
      { label: 'Tickets', amount: 5_000 },
    ],
    sights: [
      { title: 'Kenrokuen', detail: '兼六園, garden with ponds and pines', icon: 'tree' },
      { title: 'Higashi Chaya', detail: 'ひがし茶屋街, wooden tea houses', icon: 'house' },
      { title: 'Omicho Market', detail: '近江町市場, lunch at the counter', icon: 'fork-knife' },
    ],
    why: '4 of you saved gardens. Elise needs vegetarian food, and we found 6 places for that.',
  },
  {
    id: 'naoshima',
    name: 'Naoshima',
    ja: '直島',
    region: 'Kagawa, about 5 h from Tokyo by train and ferry',
    short: 'art by the sea',
    line: 'Art houses on a small island',
    photo: 'naoshima',
    priceEach: 88_500,
    minutesFromTokyo: 300,
    rain: true,
    tags: ['Sea', 'Art'],
    about: 'A small island where art sits by the water, inside old houses and under the ground.',
    costs: [
      { label: 'Trains and ferry', amount: 40_000 },
      { label: 'Stay, 2 nights', amount: 28_000 },
      { label: 'Food', amount: 14_000 },
      { label: 'Tickets', amount: 6_500 },
    ],
    sights: [
      { title: 'Chichu Art Museum', detail: '地中美術館, built under a hill', icon: 'image' },
      { title: 'Art House Project', detail: '家プロジェクト, art in old homes', icon: 'house' },
      { title: 'Yellow Pumpkin', detail: '南瓜, on the old pier', icon: 'map-pin' },
    ],
    why: 'Elise likes art, and the ferry is part of the fun.',
  },
  {
    id: 'nikko',
    name: 'Nikko',
    ja: '日光',
    region: 'Tochigi, about 2 h from Tokyo by train',
    short: 'forest and shrines',
    line: 'Forest, shrines and waterfalls',
    photo: 'nikko',
    priceEach: 41_000,
    minutesFromTokyo: 115,
    rain: false,
    tags: ['Gardens', 'Hiking', 'Hot springs'],
    about: 'Shrines under tall cedar trees, a red bridge over a mountain river and one of Japan’s tallest waterfalls.',
    costs: [
      { label: 'Trains and buses', amount: 6_000 },
      { label: 'Stay, 2 nights', amount: 20_000 },
      { label: 'Food', amount: 11_000 },
      { label: 'Tickets', amount: 4_000 },
    ],
    sights: [
      { title: 'Toshogu', detail: '東照宮, carved and painted shrine', icon: 'house' },
      { title: 'Shinkyo', detail: '神橋, the red bridge', icon: 'path' },
      { title: 'Kegon Falls', detail: '華厳滝, 97 m high', icon: 'tree' },
    ],
    why: 'The cheapest of the three places. Tomás has been here before.',
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    ja: '京都',
    region: 'Kyoto, 2 h 15 min from Tokyo by Shinkansen',
    short: 'temples and gardens',
    line: 'Moss, gravel and maple gardens',
    photo: 'kyoto',
    priceEach: 64_000,
    minutesFromTokyo: 135,
    rain: true,
    tags: ['Gardens', 'Food', 'Trains'],
    about: 'The old capital: wooden lanes, more than a thousand temples, and a railway museum with a real roundhouse.',
    costs: [
      { label: 'Trains', amount: 28_000 },
      { label: 'Stay, 2 nights', amount: 21_000 },
      { label: 'Food', amount: 12_000 },
      { label: 'Tickets', amount: 3_000 },
    ],
    sights: [
      { title: 'Kiyomizu-dera', detail: '清水寺, stage over the valley', icon: 'house' },
      { title: 'Bamboo grove', detail: '竹林の小径, best before 08:00', icon: 'tree' },
      { title: 'Kyoto Railway Museum', detail: '京都鉄道博物館, 53 trains', icon: 'train' },
    ],
    why: 'Your Kyoto trip in April is already planned.',
  },
];

export const destinations: Record<string, Destination> = Object.fromEntries(list.map((d) => [d.id, d]));
export const destinationList = list;

/** Shelves on 5.1. The first one depends on the budget, so it is made on the screen. */
export const foodShelf = [
  { title: 'Soba', detail: 'Hand cut noodles, hot or cold', photo: 'soba' as const, query: 'food' },
  { title: 'Railway towns', detail: 'Lunch counters near the tracks', photo: 'museum' as const, query: 'trains' },
];
