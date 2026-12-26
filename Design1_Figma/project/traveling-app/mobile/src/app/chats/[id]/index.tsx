import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';

import { Button, IconButton, SmallButton } from '@/components/buttons';
import { ChipPicker } from '@/components/forms';
import { ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Avatar } from '@/components/trip';
import { closeOldQuestions, markRead, resend, send } from '@/data/actions';
import { places } from '@/data/sample/places';
import { useOnline } from '@/data/network';
import { daysOf, stopsOfDay, tripPeople, tripsWith, useData, useNow } from '@/data/selectors';
import { person, roleOf } from '@/data/state';
import { useStore } from '@/data/store';
import { Icon } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { fonts, noOutline, T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { daysBetween, formatDate, localDate } from '@/domain/dates';
import { can } from '@/domain/roles';
import type { Message, MessageCard } from '@/domain/types';
import { CardView } from '@/features/chat/cards';
import { NotFound } from '@/features/NotFound';
import { useFilePicker } from '@/features/picture';
import { go } from '@/lib/nav';
import { report } from '@/lib/report';
import { plural } from '@/lib/words';

type Item = { key: string; day?: string; m?: Message; first?: boolean; seen?: boolean };

function Bubble({ m, mine, name }: { m: Message; mine: boolean; name?: string }) {
  const { c } = useTheme();
  return (
    <Col align={mine ? 'flex-end' : 'flex-start'} flex={1}>
      {name && (
        <T v="12R" color="textTertiary">
          {name}
        </T>
      )}
      {m.text && (
        <View
          style={{
            maxWidth: '85%',
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: radius.r16,
            borderTopLeftRadius: mine ? radius.r16 : radius.r4,
            borderBottomRightRadius: mine ? radius.r4 : radius.r16,
            backgroundColor: mine ? c.actionPrimary : c.surfacePrimary,
          }}
        >
          <T color={mine ? 'textOnAction' : 'textPrimary'} selectable>
            {m.text}
          </T>
        </View>
      )}
      {m.card && (
        <View style={{ width: '100%', maxWidth: 320 }}>
          <CardView card={m.card} from={m.from} />
        </View>
      )}
      {m.state === 'waiting' && (
        <Row gap={4} style={{ marginTop: 4 }}>
          <Icon name="clock" size={16} color="iconSubtle" />
          <T v="12R" color="textTertiary">
            Waiting to send
          </T>
        </Row>
      )}
      {m.state === 'failed' && (
        <Row gap={4} style={{ marginTop: 4 }}>
          <Icon name="warning-circle" size={16} color="iconError" />
          <T v="12B" color="textError">
            Not sent
          </T>
          <SmallButton type="tertiary" label="Send again" onPress={() => resend(m.id)} />
        </Row>
      )}
    </Col>
  );
}

const spans = [
  { value: '15', label: '15 min' },
  { value: '60', label: '1 hour' },
  { value: 'night', label: 'Until tonight' },
] as const;

/** 10.2, 10.5 to 10.7 and 10.12, with the sheets 10.3 and 10.11 */
export default function ChatScreen() {
  const { c } = useTheme();
  const { id, share: ask } = useLocalSearchParams<{ id: string; share?: string }>();
  const data = useData();
  const now = useNow();
  const online = useOnline();
  const me = useStore((s) => s.me)!;
  const savedPlaces = useStore((s) => s.profile.saved);
  const [text, setText] = useState('');
  const [sheet, setSheet] = useState<'share' | 'place' | 'day' | 'location' | undefined>(ask === 'location' ? 'location' : undefined);
  const [span, setSpan] = useState<(typeof spans)[number]['value']>('60');
  const [busy, setBusy] = useState(false);
  const picker = useFilePicker((f) => send(id, undefined, { type: 'photo', uri: f.uri }, online), { files: false, title: 'Share a photo' });
  const chat = data.chats.find((x) => x.id === id);
  const messages = useMemo(() => data.messages.filter((m) => m.chatId === id).sort((a, b) => a.at.localeCompare(b.at)), [data.messages, id]);
  const count = messages.length;
  useEffect(() => {
    markRead(id);
  }, [id, count]);
  useEffect(() => {
    if (chat?.tripId) closeOldQuestions(chat.tripId);
  }, [chat?.tripId]);
  const today = localDate(now);
  const rows = useMemo(() => {
    const out: Item[] = [];
    let day = '';
    let before = '';
    messages.forEach((m, i) => {
      const d = localDate(new Date(m.at));
      if (d !== day) out.push({ key: `d${d}`, day: d });
      out.push({ key: m.id, m, first: d !== day || before !== m.from, seen: i === messages.length - 1 && m.from === me && m.state === 'sent' });
      day = d;
      before = m.from;
    });
    return out.reverse();
  }, [messages, me]);
  if (!chat) return <NotFound />;
  const trip = data.trips.find((t) => t.id === chat.tripId);
  const other = chat.personId ? person(data, chat.personId) : undefined;
  const title = trip?.name ?? other?.name ?? '';
  const mayWrite = !trip || can(roleOf(data, trip.id, me), 'chat');
  const dayName = (d: string) => {
    const age = daysBetween(d, localDate(new Date()));
    if (d === today || age === 0) return 'Today';
    return age === 1 ? 'Yesterday' : formatDate(d);
  };
  const share = (card: MessageCard) => {
    setSheet(undefined);
    send(id, undefined, card, online);
  };
  const submit = () => {
    if (!text.trim()) return;
    send(id, text.trim(), undefined, online);
    setText('');
  };
  const locate = async () => {
    setBusy(true);
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (!p.granted) return toast('Turn on location in the phone settings', { problem: true });
      const at = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const until = span === 'night' ? new Date(new Date().setHours(23, 59, 0, 0)) : new Date(now.getTime() + Number(span) * 60_000);
      // Three decimals are about 100 metres. Enough to find each other, and no exact address.
      share({ type: 'location', until: until.toISOString(), lat: Math.round(at.coords.latitude * 1000) / 1000, lng: Math.round(at.coords.longitude * 1000) / 1000 });
    } catch (e) {
      report(e);
      toast('We could not find where you are', { problem: true });
    } finally {
      setBusy(false);
    }
  };
  const days = trip ? daysOf(data, trip.id) : [];
  const stops = days.flatMap((d) =>
    stopsOfDay(data, d.id)
      .filter((s) => s.placeId)
      .map((s) => ({ d, s })),
  );
  const wishes = savedPlaces.map((s) => places[s.id]).filter((p) => !!p);
  const subtitle = !online ? 'You are offline' : trip ? plural(tripPeople(data, trip.id, me).length, 'person', 'people') : `${plural(tripsWith(data, me, chat.personId!).length, 'trip')} together`;
  return (
    <Screen
      fixed
      testID="chat"
      top={
        <TopBar
          title={title}
          subtitle={subtitle}
          fallback="/chat"
          action={trip ? { icon: 'map-trifold', label: 'Open the plan', onPress: () => go(`/trips/${trip.id}`) } : { icon: 'user-circle', label: `See ${title}`, onPress: () => go(`/people/${chat.personId}`) }}
        />
      }
      bottom={
        mayWrite ? (
          <Row gap={4} align="flex-end" style={{ marginHorizontal: -8, marginVertical: -4 }}>
            <IconButton icon="plus" label="Share something" onPress={() => setSheet('share')} />
            <TextInput
              testID="message"
              accessibilityLabel={trip ? 'Message the group' : `Message ${title}`}
              placeholder={trip ? 'Message the group' : `Message ${title}`}
              placeholderTextColor={c.textTertiary}
              value={text}
              onChangeText={setText}
              multiline
              rows={1}
              maxLength={2000}
              onSubmitEditing={submit}
              submitBehavior="submit"
              returnKeyType="send"
              style={{
                flex: 1,
                minHeight: 44,
                maxHeight: 120,
                borderRadius: 22,
                paddingHorizontal: 16,
                paddingTop: 11,
                paddingBottom: 11,
                backgroundColor: c.surfaceSecondary,
                color: c.textPrimary,
                fontFamily: fonts.R,
                fontSize: 16,
                ...noOutline,
              }}
            />
            <IconButton icon="paper-plane-right" label="Send" testID="send" disabled={!text.trim()} onPress={submit} />
          </Row>
        ) : (
          <T v="14R" color="textTertiary" center>
            Guests can read the chat, but not write in it.
          </T>
        )
      }
      sheets={
        <>
          <Sheet open={sheet === 'share'} onClose={() => setSheet(undefined)} title={trip ? 'Share with your group' : `Share with ${title}`} gap={0}>
            {trip && <ListRow icon="map-pin" title="A place" subtitle="From your plan" onPress={() => setSheet('place')} />}
            {trip && <ListRow icon="path" title="A day from the plan" subtitle="So everyone sees the same route" onPress={() => setSheet('day')} />}
            {trip && can(roleOf(data, trip.id, me), 'vote') && (
              <ListRow
                icon="users"
                title="A vote"
                subtitle="Ask the group to decide"
                onPress={() => {
                  setSheet(undefined);
                  go(`/chats/${id}/vote`);
                }}
              />
            )}
            {trip && can(roleOf(data, trip.id, me), 'splitCosts') && (
              <ListRow
                icon="receipt"
                title="An expense"
                subtitle="Split it right away"
                onPress={() => {
                  setSheet(undefined);
                  go(`/expenses/new?trip=${trip.id}`);
                }}
              />
            )}
            <ListRow
              icon="image"
              title="A photo"
              subtitle="From this phone"
              onPress={() => {
                setSheet(undefined);
                picker.open();
              }}
            />
            <ListRow icon="navigation-arrow" title="Where I am" subtitle="For one hour, then it stops" onPress={() => setSheet('location')} />
          </Sheet>
          <Sheet open={sheet === 'place'} onClose={() => setSheet(undefined)} title="Share a place" gap={0}>
            {stops.map(({ d, s }) => (
              <ListRow key={s.id} icon={places[s.placeId!]?.icon ?? 'map-pin'} title={places[s.placeId!]?.name ?? s.title} subtitle={`Day ${d.number}, ${s.startsAt}`} caret={false} onPress={() => share({ type: 'stop', stopId: s.id })} />
            ))}
            {wishes
              .filter((p) => !stops.some(({ s }) => s.placeId === p.id))
              .map((p) => (
                <ListRow
                  key={p.id}
                  icon={p.icon}
                  title={p.name}
                  subtitle="From your saved places"
                  caret={false}
                  onPress={() => {
                    setSheet(undefined);
                    send(id, `What about ${p.name} (${p.ja})? ${p.tagline}.`, undefined, online);
                  }}
                />
              ))}
            {!stops.length && !wishes.length && <T color="textSecondary">Add a stop to the plan first.</T>}
          </Sheet>
          <Sheet open={sheet === 'day'} onClose={() => setSheet(undefined)} title="Share a day" gap={0}>
            {days.map((d) => (
              <ListRow key={d.id} icon="path" title={`Day ${d.number}${d.area ? ` in ${d.area}` : ''}`} subtitle={formatDate(d.date)} caret={false} onPress={() => share({ type: 'day', dayId: d.id })} />
            ))}
          </Sheet>
          <Sheet open={sheet === 'location'} onClose={() => setSheet(undefined)} title="Share where you are">
            <T v="14R" color="textSecondary">
              Only {trip ? `the ${trip.name} group` : title} sees it, and it stops by itself. We send the area, about 100 m wide.
            </T>
            <ChipPicker label="How long" wrap options={spans} value={span} onChange={setSpan} />
            <Button label="Start sharing" icon="navigation-arrow" busy={busy} onPress={() => void locate()} />
            <Button type="tertiary" label="Not now" onPress={() => setSheet(undefined)} />
          </Sheet>
          {picker.sheet}
        </>
      }
    >
      <FlatList
        inverted
        data={rows}
        keyExtractor={(r) => r.key}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 8, flexGrow: 1, justifyContent: 'flex-end' }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        ListHeaderComponent={
          !online ? (
            <Row gap={8} p={12} style={{ borderRadius: radius.r12, backgroundColor: c.surfaceWarningSubtle, marginTop: 8 }}>
              <Icon name="wifi-slash" size={20} color="iconWarning" />
              <T v="14R" style={{ flex: 1 }}>
                New messages send by themselves when you are back online.
              </T>
            </Row>
          ) : undefined
        }
        ListEmptyComponent={
          <T color="textTertiary" center style={{ transform: [{ scaleY: -1 }] }}>
            Say hello.
          </T>
        }
        renderItem={({ item: r }) => {
          if (r.day)
            return (
              <T v="12M" color="textTertiary" center style={{ paddingVertical: 8 }}>
                {dayName(r.day)}
              </T>
            );
          const m = r.m!;
          const mine = m.from === me;
          return (
            <Col gap={2}>
              <Row gap={8} align="flex-end" style={{ marginTop: r.first ? 4 : 0 }}>
                {!mine && <View style={{ width: 32 }}>{r.first && <Avatar person={person(data, m.from)} size={32} />}</View>}
                <Bubble m={m} mine={mine} name={!mine && r.first && trip ? person(data, m.from).name : undefined} />
              </Row>
              {r.seen && !trip && (
                <T v="12R" color="textTertiary" style={{ textAlign: 'right' }}>
                  Sent
                </T>
              )}
            </Col>
          );
        }}
      />
    </Screen>
  );
}
