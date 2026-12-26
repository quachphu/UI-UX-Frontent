import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/buttons';
import { MapView } from '@/components/MapView';
import { ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { Photo } from '@/components/trip';
import { saveOrder } from '@/data/actions';
import { photos } from '@/data/photos';
import { places } from '@/data/sample/places';
import { placeOf, useData } from '@/data/selectors';
import { person } from '@/data/state';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { formatDate, weekday } from '@/domain/dates';
import { bestRoute, walkingKm } from '@/domain/schedule';
import type { Day, Stop, Trip } from '@/domain/types';
import { openInMaps } from '@/lib/maps';
import { go } from '@/lib/nav';
import { joinNames, plural } from '@/lib/words';

const labels: Record<string, { text: string; x: number; y: number; soft?: boolean }[]> = {
  kd1: [
    { text: 'Kyoto Station', x: 90, y: 488 },
    { text: 'Shijo', x: 18, y: 366 },
    { text: 'Yasaka Shrine', x: 214, y: 244 },
  ],
  kd2: [
    { text: 'Kamo River', x: 112, y: 292, soft: true },
    { text: 'Gion', x: 186, y: 140 },
    { text: 'Pontocho', x: 8, y: 136 },
    { text: 'Maruyama Park', x: 234, y: 80, soft: true },
  ],
  kd3: [
    { text: 'Bamboo grove', x: 40, y: 146 },
    { text: 'Hozu River', x: 272, y: 290 },
    { text: 'Torokko Station', x: 232, y: 472 },
  ],
  kd4: [
    { text: 'Kyoto Station', x: 276, y: 134 },
    { text: 'Umekoji Park', x: 90, y: 362 },
    { text: 'Toji', x: 300, y: 430 },
  ],
  kd5: [
    { text: 'Nishiki Market', x: 88, y: 88 },
    { text: 'Kyoto Station', x: 88, y: 448 },
  ],
};
const hints: Record<string, { title?: string; text: string }> = {
  kd1: { title: '{km} km after the bus', text: 'Bags go to the machiya first, so you walk to dinner with free hands.' },
  kd2: { text: 'Start at Kiyomizu-dera before the crowds, then walk downhill to the river.' },
  kd3: { title: 'Go early, before 08:00', text: 'The bamboo path is quiet until about 08:00. The river and the train come after lunch.' },
  kd4: { title: '{km} km, mostly flat', text: 'Cafe first, then the museum when it opens at 10:00. Toji is the last stop.' },
  kd5: { title: '{km} km, then the bus', text: 'Pick up the bags at 11:00 and leave them at the station until the train.' },
};

/** 7.5, 7.9 and 7.20 to 7.22 */
export function DayMap({ day, stops, trip, viewSwitch, onList, canEdit }: { day: Day; stops: Stop[]; trip: Trip; viewSwitch: ReactNode; onList: () => void; canEdit: boolean }) {
  const { c } = useTheme();
  const data = useData();
  const best = bestRoute(stops, places, weekday(day.date));
  const needs = [...new Set(data.members.filter((m) => m.tripId === trip.id).flatMap((m) => person(data, m.personId).foodNeeds))];
  // The best meal on the route is right for the food needs of everyone.
  const food = stops.find((s) => placeOf(s)?.kind === 'food' && placeOf(s)?.photo && needs.every((n) => placeOf(s)?.suits?.includes(n)));
  const meal = placeOf(food);
  const hint = hints[day.id];
  const use = () => {
    const before = stops;
    saveOrder(day.id, best.stops);
    onList();
    toast(`The new route saves ${best.saved} minutes`, { action: { label: 'Undo', run: () => saveOrder(day.id, before) } });
  };
  return (
    <Screen
      fixed
      tab="plan"
      testID="day-map"
      top={
        <TopBar
          title={day.area || trip.name}
          subtitle={`Day ${day.number}, ${formatDate(day.date)}`}
          onBack={onList}
          action={{ icon: 'arrow-square-out', label: 'Open in Maps', onPress: () => openInMaps(`${stops[0]!.title}, ${day.area}`) }}
        />
      }
    >
      <View style={{ flex: 1, minHeight: 200 }}>
        <MapView day={day.number} stops={stops} labels={labels[day.id]} onStop={(id) => go(`/stops/${id}`)} />
        <View style={{ position: 'absolute', left: 16, top: 12 }}>{viewSwitch}</View>
      </View>
      <Col gap={12} p={16} style={{ backgroundColor: c.surfacePrimary, borderTopLeftRadius: radius.r24, borderTopRightRadius: radius.r24, marginTop: -20 }}>
        <Col gap={4}>
          <T v="20B" accessibilityRole="header">
            {best.saved ? `Best route saves ${best.saved} minutes` : (hint?.title?.replace('{km}', String(walkingKm(stops))) ?? 'This is the best route')}
          </T>
          <T v="14R" color="textSecondary">
            {best.saved ? `New order: ${joinNames(best.stops.map((s) => s.title))}. Booked stops stay at their time.` : (hint?.text ?? `${plural(stops.length, 'stop')}, ${walkingKm(stops)} km on foot.`)}
            {day.id === 'kd2' && !best.saved ? ` ${walkingKm(stops)} km on foot and one bus.` : ''}
          </T>
        </Col>
        {meal?.photo && food && (
          <Press scale={0.99} accessibilityLabel={`Best food on this route: ${meal.name}`} onPress={() => go(`/stops/${food.id}`)} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Photo source={photos[meal.photo]} square={72} />
            <Col gap={2} flex={1}>
              <T v="12B" color="textAccent">
                Best food on this route
              </T>
              <T v="16B">{meal.name}</T>
              <T v="14R" color="textTertiary">
                {meal.tagline}
              </T>
            </Col>
          </Press>
        )}
        {day.id === 'kd4' && stops.some((s) => s.id === 'kd4-museum') && <ListRow icon="train" title="Kyoto Railway Museum" subtitle="10:00 to 17:00, closed on Wednesdays" onPress={() => go('/stops/kd4-museum')} />}
        {best.saved > 0 && canEdit ? (
          <Row gap={8}>
            <Button style={{ flex: 1 }} label="Use this route" onPress={use} />
            <Button style={{ flex: 1 }} type="secondary" label="Keep my order" onPress={onList} />
          </Row>
        ) : (
          <Button type="secondary" label="Open in Maps" icon="arrow-square-out" onPress={() => openInMaps(`${stops[0]!.title}, ${day.area}`)} />
        )}
      </Col>
    </Screen>
  );
}
