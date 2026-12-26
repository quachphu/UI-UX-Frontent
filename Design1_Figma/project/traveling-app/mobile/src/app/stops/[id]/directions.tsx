import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { Button } from '@/components/buttons';
import { MapView } from '@/components/MapView';
import { EmptyState, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { placeOf, stopsOfDay, useData } from '@/data/selectors';
import { Col } from '@/design/layout';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { leaveBy } from '@/domain/schedule';
import { NotFound } from '@/features/NotFound';
import { openInMaps } from '@/lib/maps';
import { report } from '@/lib/report';

/** 7.29 and 7.19 */
export default function Directions() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const data = useData();
  const [off, setOff] = useState(false);
  const stop = data.stops.find((s) => s.id === id);
  const day = data.days.find((d) => d.id === stop?.dayId);
  if (!stop || !day) return <NotFound />;
  const all = stopsOfDay(data, day.id);
  const before = all[all.indexOf(stop) - 1];
  const place = placeOf(stop);
  const name = place?.name ?? stop.title;
  const minutes = stop.leg?.minutes ?? 0;
  const mode = stop.leg?.mode ?? 'walk';
  const meters = Math.round((minutes * 75) / 50) * 50;
  const far = meters >= 1000 ? `${Math.round(meters / 100) / 10} km` : `${meters} m`;
  const steps =
    stop.id === 'kd2-soba' && before?.id === 'kd2-sannenzaka'
      ? [
          ['Walk down Sannenzaka', '400 m, stone steps', '5 min'],
          ['Turn left at the pagoda', '500 m, look for the blue curtain', '7 min'],
        ]
      : mode === 'walk'
        ? [[`Walk from ${before?.title ?? 'the station'}`, place ? `Look for the sign ${place.ja}` : 'Follow the map', `${minutes || 5} min`]]
        : [[`Take the ${mode} from ${before?.title ?? 'the station'}`, place ? `Look for the sign ${place.ja}` : 'Follow the map', `${minutes} min`]];
  const locate = async () => {
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (!p.granted) return setOff(true);
      toast('Your phone knows where you are. Open Maps for live directions');
    } catch (e) {
      report(e);
      setOff(true);
    }
  };
  const top = (
    <TopBar
      title={off ? 'Directions' : `To ${name}`}
      subtitle={off || !before ? undefined : mode === 'walk' ? `${minutes} min on foot, ${far}` : `${minutes} min by ${mode}`}
      close
      fallback={`/stops/${id}`}
      action={off ? undefined : { icon: 'navigation-arrow', label: 'Use my location', onPress: () => void locate() }}
    />
  );
  if (off)
    return (
      <Screen top={top}>
        <EmptyState icon="navigation-arrow" title="We cannot see where you are" text="Turn on location to get walking directions and to warn you when it is time to leave.">
          <Button label="Open phone settings" onPress={() => void Linking.openSettings()} />
          <Button type="tertiary" label="Use the station instead" onPress={() => setOff(false)} />
        </EmptyState>
      </Screen>
    );
  return (
    <Screen fixed testID="directions" top={top}>
      <View style={{ flex: 1, minHeight: 200 }}>
        <MapView zoomIn={1.7} day={day.number} stops={before ? [before, stop] : [stop]} focus={before ? { x: (before.at.x + stop.at.x) / 2, y: (before.at.y + stop.at.y) / 2 } : stop.at} />
      </View>
      <Col gap={4} p={16} style={{ backgroundColor: c.surfacePrimary, borderTopLeftRadius: radius.r24, borderTopRightRadius: radius.r24, marginTop: -20, paddingBottom: 32 }}>
        <T v="20B">{before ? `Leave by ${leaveBy(stop)}` : `Be there at ${stop.startsAt}`}</T>
        {steps.map(([title, detail, time]) => (
          <ListRow key={title} icon={mode === 'walk' ? 'person-simple-walk' : mode === 'bus' ? 'bus' : 'train'} title={title!} subtitle={detail} trailing={time} />
        ))}
        <Button label="Open in Maps" icon="arrow-square-out" onPress={() => openInMaps(`${name}, ${day.area}`)} />
      </Col>
    </Screen>
  );
}
