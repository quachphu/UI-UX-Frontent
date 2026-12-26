import { useState } from 'react';

import { SearchBar } from '@/components/forms';
import { Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { T } from '@/design/Text';
import { findTopics } from '@/features/profile/help';
import { go } from '@/lib/nav';

/** 12.10 */
export default function Help() {
  const [q, setQ] = useState('');
  const found = findTopics(q);
  return (
    <Screen testID="help" top={<TopBar title="Help" fallback="/profile" />}>
      <SearchBar value={q} onChange={setQ} placeholder="Search help" />
      <Group title={q.trim() ? 'Answers' : 'People often ask'}>
        {found.map((t) => (
          <ListRow key={t.id} icon={t.icon} title={t.title} subtitle={t.detail} onPress={() => go(`/help/${t.id}`)} />
        ))}
        {!found.length && <T color="textSecondary">No answer with these words. Write to us and we help you.</T>}
      </Group>
      <Group title="Talk to us">
        <ListRow icon="chat-circle" title="Write to support" subtitle="We answer within a day" onPress={() => go('/help/contact')} />
        <ListRow icon="warning-circle" title="I need help during a trip" subtitle="Emergency numbers in Japan" onPress={() => go('/help/emergency')} />
      </Group>
    </Screen>
  );
}
