import { Button } from '@/components/buttons';
import { EmptyState } from '@/components/rows';
import { Result } from '@/components/Result';
import { Screen, TopBar } from '@/components/screen';
import { photos } from '@/data/photos';
import { destinations } from '@/data/sample/destinations';
import { places } from '@/data/sample/places';
import { useData } from '@/data/selectors';
import { useStore } from '@/data/store';
import { T } from '@/design/Text';
import { formatWhen } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { go, openTab } from '@/lib/nav';

/** 5.8 */
export default function Saved() {
  const saved = useStore((s) => s.profile.saved);
  const data = useData();
  const when = (at: string) => {
    const w = formatWhen(at, new Date());
    return w.includes(':') ? 'Saved today' : `Saved ${w}`;
  };
  return (
    <Screen top={<TopBar title="Saved places" fallback="/explore" />}>
      {saved.map(({ id, at }) => {
        const d = destinations[id];
        const p = places[id];
        if (d) return <Result key={id} image={photos[d.photo]} name={d.name} ja={d.ja} line={when(at)} foot={`About ${formatYen(d.priceEach)} each`} onPress={() => go(`/destinations/${id}`)} />;
        if (id === 'coast') return <Result key={id} image={photos.coast} name="Coast trains" ja="海" line={when(at)} foot="Day trip" onPress={() => go('/explore/results?q=trains')} />;
        if (!p) return null;
        const stop = data.stops.find((s) => s.placeId === id);
        const day = data.days.find((x) => x.id === stop?.dayId);
        const trip = data.trips.find((t) => t.id === day?.tripId);
        return (
          <Result
            key={id}
            image={photos[p.photo ?? 'kyoto']}
            name={p.name}
            ja={p.ja.slice(0, 4)}
            line={trip ? `On day ${day!.number} of ${trip.name}` : when(at)}
            foot={p.priceEach ? `${formatYen(p.priceEach)} each` : p.facts[0]?.value}
            onPress={() => go(stop ? `/stops/${stop.id}` : `/places/${id}`)}
          />
        );
      })}
      {saved.length ? (
        <T v="14R" color="textTertiary">
          Only you can see this list until you share a place in chat.
        </T>
      ) : (
        <EmptyState icon="heart" title="Nothing saved yet" text="Tap Save on a place that you like. It waits for you here.">
          <Button label="Explore places" onPress={() => openTab('explore')} />
        </EmptyState>
      )}
    </Screen>
  );
}
