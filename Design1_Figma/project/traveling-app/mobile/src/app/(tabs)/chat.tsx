import { useState } from 'react';
import { View } from 'react-native';

import { Button, SmallButton } from '@/components/buttons';
import { SearchBar } from '@/components/forms';
import { OfflineNote } from '@/components/OfflineNote';
import { EmptyState, Group } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Avatar } from '@/components/trip';
import { useOnline } from '@/data/network';
import { unread, useData, useNow } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { Icon } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { lineColor, useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { formatWhen } from '@/domain/dates';
import type { Chat } from '@/domain/types';
import { preview } from '@/features/chat/cards';
import { go } from '@/lib/nav';

const plain = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** 10.1 and 10.9 */
export default function Chats() {
  const { c } = useTheme();
  const data = useData();
  const now = useNow();
  const online = useOnline();
  const me = useStore((s) => s.me);
  const shift = useStore((s) => s.clockShift);
  const [q, setQ] = useState('');
  if (!me) return null;
  if (!data.chats.length)
    return (
      <Screen tab="chat" testID="chats">
        <EmptyState icon="chat-circle" title="No messages yet" text="Every trip gets its own chat. Start a trip or join one and say hello.">
          <Col gap={8}>
            <Button label="Start a trip" icon="plus" onPress={() => go('/trips/new/where')} />
            <Button type="secondary" label="Join with a trip code" onPress={() => go('/join/code')} />
          </Col>
        </EmptyState>
      </Screen>
    );
  const rows = data.chats
    .map((chat) => {
      const messages = data.messages.filter((m) => m.chatId === chat.id).sort((a, b) => a.at.localeCompare(b.at));
      const title = chat.tripId ? (data.trips.find((t) => t.id === chat.tripId)?.name ?? '') : person(data, chat.personId!).name;
      const found = q.trim() ? messages.filter((m) => m.text && plain(m.text).includes(plain(q.trim()))).at(-1) : undefined;
      return { chat, title, last: found ?? messages.at(-1), found, hit: !q.trim() || !!found || plain(title).includes(plain(q.trim())), n: unread(data, chat.id, me) };
    })
    .filter((r) => r.hit && r.title)
    .sort((a, b) => (b.last?.at ?? '').localeCompare(a.last?.at ?? ''));
  const real = new Date(now.getTime() - shift);
  const tripIds = data.trips.map((t) => t.id);
  const mark = (chat: Chat) => {
    if (chat.personId) return <Avatar person={person(data, chat.personId)} />;
    return (
      <View style={{ width: 40, height: 40, borderRadius: radius.r12, borderWidth: 3, borderColor: lineColor(c, (tripIds.indexOf(chat.tripId!) % 5) + 1), backgroundColor: c.surfacePrimary, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="train" size={20} color="iconInfo" />
      </View>
    );
  };
  const list = (items: typeof rows) =>
    items.map(({ chat, title, last, n }) => {
      const line = preview(data, last, me, !!chat.personId);
      return (
        <Press
          key={chat.id}
          scale={0.99}
          onPress={() => go(`/chats/${chat.id}`)}
          accessibilityLabel={`${title}. ${line}${n ? `. ${n} new` : ''}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: 64 }}
        >
          {mark(chat)}
          <Col flex={1}>
            <T v="16B">{title}</T>
            <T v={n ? '14M' : '14R'} color={n ? 'textPrimary' : 'textTertiary'} numberOfLines={1}>
              {line}
            </T>
          </Col>
          <Col gap={4} align="flex-end">
            {last && (
              <T v="12R" color="textTertiary">
                {formatWhen(last.at, new Date(last.at) > real ? now : real)}
              </T>
            )}
            {n > 0 ? (
              <View style={{ minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 6, backgroundColor: c.surfaceAccent, alignItems: 'center', justifyContent: 'center' }}>
                <T v="12B" color="textOnAction" maxFontSizeMultiplier={1.1}>
                  {n}
                </T>
              </View>
            ) : (
              <View style={{ height: 20 }} />
            )}
          </Col>
        </Press>
      );
    });
  const trips = rows.filter((r) => r.chat.tripId);
  const people = rows.filter((r) => r.chat.personId);
  return (
    <Screen tab="chat" testID="chats">
      <Row justify="space-between">
        <T v="24B" accessibilityRole="header">
          Chat
        </T>
        <SmallButton label="New" icon="pencil-simple" onPress={() => go('/chats/new')} />
      </Row>
      {!online && <OfflineNote />}
      <SearchBar value={q} onChange={setQ} placeholder="Search messages" />
      {trips.length > 0 && <Group title="Trips">{list(trips)}</Group>}
      {people.length > 0 && <Group title="People">{list(people)}</Group>}
      {!rows.length && <T color="textSecondary">No message with these words. Try a shorter word.</T>}
    </Screen>
  );
}
