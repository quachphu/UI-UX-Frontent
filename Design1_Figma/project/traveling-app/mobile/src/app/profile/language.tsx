import { Choice, SwitchRow } from '@/components/forms';
import { Group } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { setPrefs } from '@/data/actions';
import { useAbout } from '@/data/rates';
import { useStore } from '@/data/store';

/** 12.7 */
export default function Language() {
  const { currency, showJapanese } = useStore((s) => s.prefs);
  const about = useAbout()(1500);
  const next = (c: typeof currency) => (currency === c && about ? `¥1,500 is ${about}` : 'Shown next to yen, today’s rate');
  return (
    <Screen top={<TopBar title="Language and currency" fallback="/profile" />}>
      <Group title="App language" gap={8}>
        <Choice title="English" detail="English" selected onPress={() => {}} />
        <Choice title="日本語" detail="Japanese, coming later" selected={false} disabled onPress={() => {}} />
        <Choice title="Español" detail="Spanish, coming later" selected={false} disabled onPress={() => {}} />
      </Group>
      <Group title="Money" gap={8}>
        <Choice title="Japanese yen" detail="¥1,500" selected={currency === 'JPY'} onPress={() => setPrefs((p) => void (p.currency = 'JPY'))} />
        <Choice title="US dollar" detail={next('USD')} selected={currency === 'USD'} onPress={() => setPrefs((p) => void (p.currency = 'USD'))} />
        <Choice title="Euro" detail={next('EUR')} selected={currency === 'EUR'} onPress={() => setPrefs((p) => void (p.currency = 'EUR'))} />
      </Group>
      <SwitchRow title="Show Japanese names" detail="Useful for signs and taxis" on={showJapanese} onChange={(v) => setPrefs((p) => void (p.showJapanese = v))} />
    </Screen>
  );
}
