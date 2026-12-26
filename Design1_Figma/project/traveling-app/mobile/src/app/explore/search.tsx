import { useState } from 'react';

import { SearchBar } from '@/components/forms';
import { Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { destinationList } from '@/data/sample/destinations';
import { setPrefs } from '@/data/actions';
import { useStore } from '@/data/store';
import { noFilters, searchDestinations } from '@/domain/search';
import { swap } from '@/lib/nav';

/** 5.2 */
export default function Search() {
  const recent = useStore((s) => s.prefs.searches);
  const [q, setQ] = useState('');
  const text = q.trim();
  const found = text ? searchDestinations(destinationList, text, noFilters).fits.slice(0, 4) : [];
  const search = (value: string) => {
    if (!value.trim()) return;
    setPrefs((p) => void (p.searches = [value.trim(), ...p.searches.filter((x) => x !== value.trim())].slice(0, 5)));
    swap(`/explore/results?q=${encodeURIComponent(value.trim())}`);
  };
  return (
    <Screen top={<TopBar title="Search" fallback="/explore" />}>
      <SearchBar autoFocus value={q} onChange={setQ} placeholder="Search places, food or areas" onSubmit={() => search(q)} />
      {text !== '' && (
        <Group title="Suggestions">
          <ListRow icon="magnifying-glass" title={text} subtitle="Search all of Japan" onPress={() => search(text)} />
          {found.map((d) => (
            <ListRow key={d.id} icon="map-pin" title={d.name} subtitle={d.line} onPress={() => swap(`/destinations/${d.id}`)} />
          ))}
        </Group>
      )}
      {recent.length > 0 && (
        <Group title="Recent">
          {recent.map((r) => (
            <ListRow key={r} icon="clock-counter-clockwise" title={r} subtitle="Search again" onPress={() => search(r)} />
          ))}
        </Group>
      )}
    </Screen>
  );
}
