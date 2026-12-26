import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, SmallButton } from '@/components/buttons';
import { Chip } from '@/components/forms';
import { EmptyState } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { SwipePages } from '@/components/SwipePages';
import { toast } from '@/components/Toast';
import { RouteLeg, RouteStop, StationSign } from '@/components/trip';
import { suggestDay } from '@/data/actions';
import { stopNote, stopsOfDay, useData, useTrip } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Row } from '@/design/layout';
import { T } from '@/design/Text';
import { formatDate } from '@/domain/dates';
import { can } from '@/domain/roles';
import { walkingKm } from '@/domain/schedule';
import { DayMap } from '@/features/day/DayMap';
import { NotFound } from '@/features/NotFound';
import { go } from '@/lib/nav';
import { plural } from '@/lib/words';

/** 7.3 to 7.11 and 7.20 to 7.22: a day as a list or as a map. Swipe sideways for the next day. */
export default function DayScreen() {
  const navigation = useNavigation<{ setParams(p: Record<string, string | undefined>): void }>();
  const { id, n, map: startMap } = useLocalSearchParams<{ id: string; n: string; map?: string }>();
  const view = useTrip(id);
  const data = useData();
  const me = useStore((s) => s.me)!;
  const [map, setMap] = useState(startMap === '1');
  const number = Number(n);
  const day = view?.days.find((d) => d.number === number);
  if (!view || !day) return <NotFound />;
  const { trip, people, days, role } = view;
  const stops = stopsOfDay(data, day.id);
  const previous = days.find((d) => d.number === number - 1);
  const next = days.find((d) => d.number === number + 1);
  // Only this screen turns its page, also when another one opened in the meantime.
  const turn = (to: number) => navigation.setParams({ n: String(to), map: undefined });
  const edit = can(role, 'editPlan') && trip.status !== 'done';
  const swap = (
    <Row gap={8} accessibilityRole="radiogroup">
      <Chip role="radio" label="List" selected={!map} onPress={() => setMap(false)} />
      <Chip role="radio" label="Map" selected={map} onPress={() => setMap(true)} />
    </Row>
  );
  if (map && stops.length) return <DayMap day={day} stops={stops} trip={trip} viewSwitch={swap} onList={() => setMap(false)} canEdit={edit} />;
  const suggested = stops.some((s) => s.placeId === 'omicho');
  const line = day.id === 'kd1' ? `${walkingKm(stops)} km on foot, trains already paid` : suggested ? 'Your first day, planned together' : `${walkingKm(stops)} km on foot, ${plural(stops.length, 'stop')}`;
  return (
    <Screen
      tab="plan"
      testID="day"
      top={
        <TopBar
          title={trip.name}
          subtitle={trip.id === 'kyoto-spring' ? `${plural(people.length, 'person', 'people')} editing together` : [day.area, plural(people.length, 'person', 'people')].filter(Boolean).join(', ')}
          fallback={`/trips/${id}`}
          action={{ icon: 'user-plus', label: 'Add people', onPress: () => go(`/trips/${id}/invite`) }}
        />
      }
    >
      <SwipePages page={number} onPrevious={previous && (() => turn(number - 1))} onNext={next && (() => turn(number + 1))}>
        <StationSign
          day={day.number}
          ja={day.ja || trip.ja}
          name={day.area || trip.name}
          date={formatDate(day.date)}
          current={`Day ${day.number}`}
          previous={previous && { label: previous.area === day.area ? `Day ${previous.number}` : previous.area, onPress: () => turn(number - 1) }}
          next={next && { label: next.area === day.area ? `Day ${next.number}` : next.area, onPress: () => turn(number + 1) }}
        />
        {stops.length ? (
          <>
            <Row justify="space-between" gap={8} wrap>
              {swap}
              {edit && (
                <Row gap={8}>
                  <SmallButton label="Edit" icon="pencil-simple" onPress={() => go(`/trips/${id}/day/${n}/edit`)} />
                  <SmallButton label="Best route" icon="sparkle" accessibilityLabel="Find the best route" onPress={() => setMap(true)} />
                </Row>
              )}
            </Row>
            <T v="14M" color="textSecondary">
              {line}
            </T>
            <View>
              {stops.map((s, i) => (
                <View key={s.id}>
                  {i > 0 && s.leg && <RouteLeg day={day.number} mode={s.leg.mode} minutes={s.leg.minutes} />}
                  <RouteStop day={day.number} stop={s.position} name={s.title} time={s.startsAt} detail={s.detail} note={stopNote(data, s, me)} last={i === stops.length - 1} onPress={() => go(`/stops/${s.id}`)} />
                </View>
              ))}
            </View>
            {edit && <Button label="Add a stop" icon="plus" onPress={() => go(`/trips/${id}/add-stop?day=${day.number}`)} />}
          </>
        ) : (
          <EmptyState icon="path" title={`Nothing on day ${day.number} yet`} text="Add the first stop yourself, or start from what your group saved.">
            <Button label="Add a stop" icon="plus" disabled={!edit} onPress={() => go(`/trips/${id}/add-stop?day=${day.number}`)} />
            {trip.destinationId === 'kanazawa' && day.number === 1 && edit && (
              <Button
                type="secondary"
                label="Suggest a day for us"
                icon="sparkle"
                onPress={() => {
                  suggestDay(day.id);
                  toast('Your day in Kanazawa is ready');
                }}
              />
            )}
          </EmptyState>
        )}
      </SwipePages>
    </Screen>
  );
}
