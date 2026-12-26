import { ScrollView } from 'react-native';

import { SmallButton } from '@/components/buttons';
import { SearchBar } from '@/components/forms';
import { ListRow } from '@/components/rows';
import { Screen } from '@/components/screen';
import { DestinationCard } from '@/components/trip';
import { photos } from '@/data/photos';
import { destinationList } from '@/data/sample/destinations';
import { openTrips, useData } from '@/data/selectors';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { dayOfMonth, shortMonth } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import type { PhotoKey } from '@/domain/types';
import { go } from '@/lib/nav';

type Card = { name: string; detail: string; photo: PhotoKey; href: string };
const find = (q: string) => `/explore/results?q=${encodeURIComponent(q)}`;
const cardLine: Record<string, string> = { kanazawa: 'Gardens, gold leaf and seafood' };

/** 5.1 */
export default function Explore() {
  const data = useData();
  const choosing = openTrips(data).find((t) => t.status === 'choosing');
  const vote = data.votes.find((v) => v.tripId === choosing?.id && v.kind === 'destination' && v.status === 'open');
  const budget = choosing?.budgetEach ?? 80_000;
  const shelves: { title: string; cards: Card[] }[] = [
    {
      title: `Fits a ${formatYen(budget)} budget`,
      cards: destinationList.filter((d) => d.priceEach <= budget && d.id !== 'kyoto').map((d) => ({ name: d.name, detail: cardLine[d.id] ?? d.line, photo: d.photo, href: `/destinations/${d.id}` })),
    },
    {
      title: 'By the sea',
      cards: [
        { name: 'Naoshima', detail: 'Art houses on a small island', photo: 'naoshima', href: '/destinations/naoshima' },
        { name: 'Coast trains', detail: 'Lines that run beside the water', photo: 'coast', href: find('trains') },
      ],
    },
    {
      title: 'For people who love food',
      cards: [
        { name: 'Soba', detail: 'Hand cut noodles, hot or cold', photo: 'soba', href: data.stops.some((s) => s.id === 'kd2-soba') ? '/stops/kd2-soba' : find('soba') },
        { name: 'Railway towns', detail: 'Lunch counters near the tracks', photo: 'museum', href: find('railway') },
      ],
    },
  ];
  return (
    <Screen tab="explore" testID="explore">
      <Col gap={12}>
        <Row justify="space-between">
          <T v="24B" accessibilityRole="header">
            Explore
          </T>
          <SmallButton label="Saved" icon="heart" onPress={() => go('/explore/saved')} />
        </Row>
        <SearchBar placeholder="Search places, food or areas" onPress={() => go('/explore/search')} />
      </Col>
      {choosing && vote && (
        <ListRow
          icon="users"
          title={`${choosing.name} vote is open`}
          subtitle={`${vote.options.length} places, closes ${shortMonth(vote.closesAt)} ${dayOfMonth(vote.closesAt.slice(0, 10))}`}
          onPress={() => go(`/trips/${choosing.id}/vote`)}
        />
      )}
      {shelves.map(
        (s) =>
          s.cards.length > 0 && (
            <Col key={s.title} gap={12}>
              <T v="20B" accessibilityRole="header">
                {s.title}
              </T>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }} snapToInterval={252} decelerationRate="fast">
                {s.cards.map((x) => (
                  <DestinationCard key={x.name} image={photos[x.photo]} name={x.name} detail={x.detail} onPress={() => go(x.href)} />
                ))}
              </ScrollView>
            </Col>
          ),
      )}
    </Screen>
  );
}
