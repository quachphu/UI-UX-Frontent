import { Choice } from '@/components/forms';
import { Group } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { setPrefs } from '@/data/actions';
import { useStore } from '@/data/store';

const looks = [
  { value: 'system', title: 'Like your phone', detail: 'Changes when your phone changes' },
  { value: 'light', title: 'Light', detail: 'Bright background' },
  { value: 'dark', title: 'Dark', detail: 'Easier on your eyes at night' },
] as const;

/** 12.26 */
export default function AppearanceScreen() {
  const appearance = useStore((s) => s.prefs.appearance);
  return (
    <Screen top={<TopBar title="Appearance" fallback="/profile" />}>
      <Group title="Colors" gap={8}>
        {looks.map((l) => (
          <Choice key={l.value} title={l.title} detail={l.detail} selected={appearance === l.value} onPress={() => setPrefs((p) => void (p.appearance = l.value))} />
        ))}
      </Group>
    </Screen>
  );
}
