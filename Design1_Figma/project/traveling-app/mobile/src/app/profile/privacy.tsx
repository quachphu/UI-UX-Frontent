import { SwitchRow } from '@/components/forms';
import { Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { setPrefs } from '@/data/actions';
import { read, useStore } from '@/data/store';
import { confirmOwner } from '@/features/AppLock';
import { go } from '@/lib/nav';
import { shareText } from '@/lib/share';

/** 12.8 */
export default function Privacy() {
  const prefs = useStore((s) => s.prefs);
  const flip = (key: 'hideAmounts' | 'showFood' | 'showOnline' | 'shareLocation') => (v: boolean) => setPrefs((p) => void (p[key] = v));
  const lock = async (v: boolean) => {
    if (!(await confirmOwner(v ? 'Turn on the app lock' : 'Turn off the app lock'))) return;
    setPrefs((p) => void (p.lock = v));
    toast(v ? 'The app locks after one minute away' : 'The app lock is off');
  };
  const copyData = () => {
    const { data, profile, prefs: p, me } = read();
    const { cards, bank, documents, ...rest } = profile;
    void shareText(JSON.stringify({ madeAt: new Date().toISOString(), me: me && data.people[me], profile: { ...rest, cards: cards.length, bank: !!bank, documents: documents.map((d) => d.title) }, settings: p, trips: data }, null, 1));
  };
  return (
    <Screen testID="privacy" top={<TopBar title="Privacy and security" fallback="/profile" />}>
      <Group title="This phone">
        <SwitchRow title="Lock the app" detail="Ask for your face or phone code" on={prefs.lock} onChange={(v) => void lock(v)} />
        <SwitchRow title="Hide amounts on the lock screen" detail="Messages say you have a new expense" on={prefs.hideAmounts} onChange={flip('hideAmounts')} />
      </Group>
      <Group title="Your groups">
        <SwitchRow title="Show my food needs" detail="Helps pick places for everyone" on={prefs.showFood} onChange={flip('showFood')} />
        <SwitchRow title="Show when I am online" detail="The small green note in a vote" on={prefs.showOnline} onChange={flip('showOnline')} />
        <SwitchRow title="Share my location" detail="Only when you choose it in chat" on={prefs.shareLocation} onChange={flip('shareLocation')} />
      </Group>
      <Group title="Your data">
        <ListRow icon="clock-counter-clockwise" title="Your devices" subtitle="See where you are signed in" onPress={() => go('/profile/devices')} />
        <ListRow icon="file-text" title="Get a copy of your data" subtitle="A text file that you can save or send" onPress={copyData} />
        <ListRow icon="trash" title="Delete your account" subtitle="Read what happens first" onPress={() => go('/profile/delete')} />
      </Group>
    </Screen>
  );
}
