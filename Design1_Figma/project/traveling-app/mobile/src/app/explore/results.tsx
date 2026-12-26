import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';

import { Button, SmallButton } from '@/components/buttons';
import { Chip, ChipPicker, ChipSet, SearchBar, SwitchRow } from '@/components/forms';
import { EmptyState, Group, ListRow, LoadingRow } from '@/components/rows';
import { Result } from '@/components/Result';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { checkConnection, useOnline } from '@/data/network';
import { photos } from '@/data/photos';
import { destinationList } from '@/data/sample/destinations';
import { places } from '@/data/sample/places';
import { openTrips, useData } from '@/data/selectors';
import { Row } from '@/design/layout';
import { T } from '@/design/Text';
import { formatYen } from '@/domain/money';
import { noFilters, searchDestinations, searchPlaces, type Filters } from '@/domain/search';
import { go, goBack } from '@/lib/nav';
import { plural } from '@/lib/words';

const likes = ['Gardens', 'Sea', 'Food', 'Trains', 'Art', 'Hot springs', 'Hiking'];
const budgets = [null, 40_000, 60_000, 80_000];
const times = [null, 120, 180, 300];

/** 5.3, 5.4, 5.5, 5.11 and 5.12 */
export default function Results() {
  const { q = '' } = useLocalSearchParams<{ q: string }>();
  const data = useData();
  const online = useOnline();
  const budget = openTrips(data).find((t) => t.status === 'choosing')?.budgetEach ?? 80_000;
  const [query, setQuery] = useState(q);
  const [filters, setFilters] = useState<Filters>({ ...noFilters, budget });
  const [draft, setDraft] = useState<Filters>(filters);
  const [sheet, setSheet] = useState(false);
  const [asked, setAsked] = useState('');
  const key = JSON.stringify([query, filters]);
  // Wait until the person stops typing, as a real search service needs.
  useEffect(() => {
    const t = setTimeout(() => setAsked(key), 450);
    return () => clearTimeout(t);
  }, [key]);
  const busy = asked !== key;
  const { fits, over } = useMemo(() => searchDestinations(destinationList, query, filters), [query, filters]);
  const spots = useMemo(() => searchPlaces(Object.values(places), query), [query]);
  const openFilters = () => {
    setDraft(filters);
    setSheet(true);
  };
  const budgetOptions = [...new Set([...budgets, budget])].sort((a, b) => (a ?? 0) - (b ?? 0));
  const preview = searchDestinations(destinationList, query, draft).fits.length;
  return (
    <Screen
      top={<TopBar title="Search" fallback="/explore" action={{ icon: 'sliders-horizontal', label: 'Filters', onPress: openFilters }} />}
      sheets={
        <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters">
          <Group title="Budget for each person" gap={8}>
            <ChipPicker
              label="Budget"
              wrap
              options={budgetOptions.map((b) => ({ value: String(b), label: b ? formatYen(b) : 'Any' }))}
              value={String(draft.budget)}
              onChange={(v) => setDraft({ ...draft, budget: v === 'null' ? null : Number(v) })}
            />
          </Group>
          <Group title="Time from Tokyo" gap={8}>
            <ChipPicker
              label="Time from Tokyo"
              wrap
              options={times.map((m) => ({ value: String(m), label: m ? `Under ${m / 60} h` : 'Any' }))}
              value={String(draft.minutes)}
              onChange={(v) => setDraft({ ...draft, minutes: v === 'null' ? null : Number(v) })}
            />
          </Group>
          <Group title="What you like" gap={8}>
            <ChipSet options={likes} values={draft.likes} onChange={(v) => setDraft({ ...draft, likes: v })} />
          </Group>
          <SwitchRow title="Good in the rain" detail="Mostly indoors or under cover" on={draft.rain} onChange={(rain) => setDraft({ ...draft, rain })} />
          <Button
            label={preview ? `Show ${plural(preview, 'place')}` : 'No places match'}
            disabled={!preview}
            onPress={() => {
              setFilters(draft);
              setSheet(false);
            }}
          />
          <Button type="tertiary" label="Clear all" onPress={() => setDraft(noFilters)} />
        </Sheet>
      }
    >
      <SearchBar value={query} onChange={setQuery} placeholder="Search places, food or areas" />
      <Row gap={8} wrap>
        {filters.budget && <Chip selected icon="check" label={`Under ${formatYen(filters.budget)}`} onPress={() => setFilters({ ...filters, budget: null })} />}
        {filters.minutes && <Chip selected icon="check" label={`Under ${filters.minutes / 60} h`} onPress={() => setFilters({ ...filters, minutes: null })} />}
        {filters.likes.map((l) => (
          <Chip key={l} selected icon="check" label={l} onPress={() => setFilters({ ...filters, likes: filters.likes.filter((x) => x !== l) })} />
        ))}
        {filters.rain && <Chip selected icon="check" label="Good in the rain" onPress={() => setFilters({ ...filters, rain: false })} />}
        <SmallButton label="Filters" icon="sliders-horizontal" onPress={openFilters} />
      </Row>
      {!online ? (
        <EmptyState icon="wifi-slash" title="You are offline" text="Search needs internet. Your trips and saved places still work.">
          <Button label="Try again" onPress={() => void checkConnection()} />
          <Button type="tertiary" label="See saved places" onPress={() => go('/explore/saved')} />
        </EmptyState>
      ) : busy ? (
        <>
          {[1, 2, 3, 4].map((n) => (
            <LoadingRow key={n} />
          ))}
          <T v="14R" color="textTertiary" center accessibilityLiveRegion="polite">
            Looking for places
          </T>
        </>
      ) : !fits.length && !spots.length ? (
        <EmptyState icon="magnifying-glass" title="No places match" text={over ? `${over.name} fits, but it is ${formatYen(over.priceEach - filters.budget!)} over your budget filter.` : 'Try a shorter word, or fewer filters.'}>
          {over && <Button label="Show places over budget" onPress={() => setFilters({ ...filters, budget: null })} />}
          <Button type={over ? 'tertiary' : 'secondary'} label="Clear the search" onPress={() => goBack('/explore')} />
        </EmptyState>
      ) : (
        <>
          {fits.length > 0 && (
            <T v="14R" color="textTertiary" accessibilityLiveRegion="polite">
              {plural(fits.length, 'place')}
              {filters.budget ? ' in budget' : ''}
            </T>
          )}
          {fits.map((d) => (
            <Result key={d.id} image={photos[d.photo]} name={d.name} ja={d.ja} line={d.line} foot={`About ${formatYen(d.priceEach)} each`} onPress={() => go(`/destinations/${d.id}`)} />
          ))}
          {spots.length > 0 && (
            <Group title="Things to do">
              {spots.map((p) => {
                const stop = data.stops.find((s) => s.placeId === p.id);
                return <ListRow key={p.id} icon={p.icon} title={p.name} subtitle={stop ? `${p.tagline}. On your plan` : p.tagline} onPress={() => go(stop ? `/stops/${stop.id}` : `/places/${p.id}`)} />;
              })}
            </Group>
          )}
        </>
      )}
    </Screen>
  );
}
