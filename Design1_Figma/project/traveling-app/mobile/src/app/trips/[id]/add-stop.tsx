import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/buttons';
import { ChipPicker, Choice, Input, SearchBar, Stepper } from '@/components/forms';
import { Banner, Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { addStop, startVote } from '@/data/actions';
import { onTheWay, places, savedByGroup } from '@/data/sample/places';
import { stopsOfDay, useData, useNow, useTrip } from '@/data/selectors';
import { person } from '@/data/state';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { weekday } from '@/domain/dates';
import { formatYen } from '@/domain/money';
import { checkFit, freeSlots, toMinutes, toTime } from '@/domain/schedule';
import { searchPlaces } from '@/domain/search';
import type { Place, Stop } from '@/domain/types';
import { NotFound } from '@/features/NotFound';
import { goBack, go } from '@/lib/nav';

const kinds = [
  { value: 'all', label: 'For us' },
  { value: 'food', label: 'Food' },
  { value: 'temple', label: 'Temples' },
  { value: 'shop', label: 'Shops' },
  { value: 'rain', label: 'Rainy day' },
] as const;
type Kind = (typeof kinds)[number]['value'];
const spots = [...onTheWay, ...savedByGroup];

/** 7.12, with the sheet 7.13 */
export default function AddStop() {
  const { id, day: n = '1' } = useLocalSearchParams<{ id: string; day: string }>();
  const view = useTrip(id);
  const data = useData();
  const now = useNow();
  const day = view?.days.find((d) => d.number === Number(n));
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<Kind>('all');
  const [picked, setPicked] = useState<Place>();
  const [own, setOwn] = useState(false);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [minutes, setMinutes] = useState(45);
  const [slot, setSlot] = useState<string>();
  const [time, setTime] = useState('15:00');
  if (!view || !day) return <NotFound />;
  const stops = stopsOfDay(data, day.id);
  const here = new Set(stops.map((s) => s.placeId));
  const near = day.area === 'Higashiyama' || day.area === 'Gion';
  const needs = [...new Set(data.members.filter((m) => m.tripId === id).flatMap((m) => person(data, m.personId).foodNeeds))];
  const right = (p: Place) => !here.has(p.id) && (kind === 'all' || (kind === 'rain' ? !!p.indoors : p.kind === kind));
  const safe = (p: Place) => p.kind !== 'food' || needs.every((x) => p.suits?.includes(x));
  const found = q.trim() ? searchPlaces(Object.values(places), q).filter(right) : [];
  const way = near ? onTheWay.map((x) => ({ ...x, p: places[x.placeId]! })).filter((x) => right(x.p) && safe(x.p)) : [];
  const saved = near ? savedByGroup.map((x) => ({ ...x, p: places[x.placeId]! })).filter((x) => right(x.p) && safe(x.p)) : [];
  const others = !near
    ? Object.values(places)
        .filter((p) => (view.trip.destinationId === 'kanazawa') === ['omicho', 'kenrokuen', 'higashichaya'].includes(p.id))
        .filter(right)
        .filter(safe)
        .slice(0, 6)
    : [];

  const name = own ? title.trim() : (picked?.name ?? '');
  const draft = (startsAt: string): Stop => ({
    id: 'new',
    dayId: day.id,
    position: 0,
    placeId: picked?.id,
    title: name,
    startsAt,
    minutes,
    detail: '',
    booked: false,
    at: spots.find((s) => s.placeId === picked?.id)?.at ?? { x: 232, y: 266 },
  });
  const free = freeSlots(stops, draft('10:00'), own ? undefined : picked, weekday(day.date));
  const custom = slot === 'custom' || !free.length;
  const at = custom ? time : (slot ?? free[0]!.startsAt);
  const fit = checkFit(draft(at), stops, own ? undefined : picked, weekday(day.date));

  const choose = (p: Place, length = 45) => {
    setPicked(p);
    setOwn(false);
    setMinutes(length);
    setSlot(undefined);
    setOpen(true);
  };
  const save = () => {
    addStop(day.id, own ? '' : picked!.id, at, minutes, own ? { title: name, detail: `Your own place, ${minutes} min` } : undefined);
    setOpen(false);
    goBack(`/trips/${id}/day/${n}`);
    toast(`${name} is on day ${n} at ${at}`);
  };
  const ask = () => {
    startVote(id, { question: `Add ${name} to day ${n}?`, answers: [`Yes, at ${at}`, 'No, keep the day free'], multiple: false, changesPlan: false, closesAt: new Date(now.getTime() + 86_400_000).toISOString() });
    setOpen(false);
    go(`/chats/${id}`);
  };
  const row = (p: Place, subtitle: string, price?: string, length?: number) => <ListRow key={p.id} icon={p.icon} title={p.name} subtitle={subtitle} trailing={price} caret={false} onPress={() => choose(p, length)} />;
  const price = (p: Place) => (p.priceEach ? formatYen(p.priceEach) : p.facts.some((f) => f.value === 'Free') ? 'Free' : undefined);
  return (
    <Screen
      testID="add-stop"
      top={<TopBar title="Add a stop" subtitle={`Day ${n}, ${day.area || view.trip.name}`} close fallback={`/trips/${id}/day/${n}`} />}
      sheets={
        <Sheet open={open} onClose={() => setOpen(false)} title={own ? 'Your own place' : name}>
          <T v="14R" color="textSecondary">
            On day {n}
            {day.area ? ` in ${day.area}` : ''}
          </T>
          {own && <Input label="Name of the place" value={title} onChangeText={setTitle} maxLength={60} placeholder="Pottery shop" />}
          {free.map((s) => (
            <Choice
              key={s.startsAt}
              title={s.after ? `After ${s.after.title.replace(/^Lunch at /, '')}, ${s.startsAt}` : `Start at ${s.startsAt}`}
              detail={s.extra ? `Adds ${s.extra} min on the way` : 'Fits into the free time'}
              selected={!custom && at === s.startsAt}
              onPress={() => setSlot(s.startsAt)}
            />
          ))}
          <Choice title="Another time" detail={free.length ? 'Choose it yourself' : 'We found no free time that fits by itself'} selected={custom} onPress={() => setSlot('custom')} />
          {custom && (
            <Card>
              <T v="14R" color="textSecondary">
                Start time
              </T>
              <Stepper
                value={time}
                lessLabel="15 minutes earlier"
                moreLabel="15 minutes later"
                onLess={() => setTime(toTime(Math.max(5 * 60, toMinutes(time) - 15)))}
                onMore={() => setTime(toTime(Math.min(23 * 60, toMinutes(time) + 15)))}
              />
            </Card>
          )}
          <Card>
            <T v="14R" color="textSecondary">
              How long do you stay?
            </T>
            <Stepper value={`${minutes} min`} lessLabel="15 minutes less" moreLabel="15 minutes more" onLess={minutes > 15 ? () => setMinutes(minutes - 15) : undefined} onMore={minutes < 240 ? () => setMinutes(minutes + 15) : undefined} />
          </Card>
          {!fit.ok && <Banner kind="warning" title="This does not fit" detail={fit.text} />}
          <Button label={`Add to day ${n}`} disabled={!fit.ok || !name} onPress={save} />
          <Button type="tertiary" label="Ask the group first" disabled={!name} onPress={ask} />
        </Sheet>
      }
    >
      <SearchBar value={q} onChange={setQ} placeholder={near ? 'Search places near this route' : 'Search places'} />
      <ChipPicker label="Kind of place" options={kinds} value={kind} onChange={setKind} />
      {q.trim() ? (
        <Group title="Places">
          {found.map((p) => row(p, safe(p) ? p.tagline : `${p.tagline}. Check the menu for ${needs.join(' and ').toLowerCase()}`, price(p)))}
          {!found.length && <T color="textSecondary">Nothing with this name. You can add your own place.</T>}
        </Group>
      ) : (
        <>
          {way.length > 0 && <Group title="On your way">{way.map((x) => row(x.p, x.p.kind === 'food' ? x.p.tagline : `${x.p.ja}, ${x.p.tagline[0]!.toLowerCase()}${x.p.tagline.slice(1)}`, x.price, x.minutes))}</Group>}
          {saved.length > 0 && <Group title="Saved by your group">{saved.map((x) => row(x.p, x.p.tagline, x.price, x.minutes))}</Group>}
          {others.length > 0 && <Group title="Good for your group">{others.map((p) => row(p, p.tagline, price(p)))}</Group>}
          {!way.length && !saved.length && !others.length && <T color="textSecondary">Nothing here for this filter. Try another one, or search.</T>}
        </>
      )}
      <Button
        type="secondary"
        label="Add my own place"
        icon="pencil-simple"
        onPress={() => {
          setOwn(true);
          setTitle(q.trim());
          setPicked(undefined);
          setSlot(undefined);
          setOpen(true);
        }}
      />
    </Screen>
  );
}
