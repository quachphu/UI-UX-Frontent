import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { Yen } from '@/domain/types';
import { useStore } from './store';

type Rates = { day: string; USD: number; EUR: number };
const KEY = 'tomotabi-rates';
const today = () => new Date().toISOString().slice(0, 10);

/** Rates of the European Central Bank. They change once a day, so one request a day is enough. */
export async function loadRates(): Promise<Rates | null> {
  const saved = await AsyncStorage.getItem(KEY)
    .then((t) => (t ? (JSON.parse(t) as Rates) : null))
    .catch(() => null);
  if (saved?.day === today()) return saved;
  try {
    const r = await fetch('https://api.frankfurter.dev/v1/latest?base=JPY&symbols=USD,EUR');
    if (!r.ok) return saved;
    const body = (await r.json()) as { rates?: { USD?: number; EUR?: number } };
    if (!body.rates?.USD || !body.rates.EUR) return saved;
    const next = { day: today(), USD: body.rates.USD, EUR: body.rates.EUR };
    await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    return next;
  } catch {
    return saved;
  }
}

/** "about $9.80" next to yen, when the person chose a second currency. Yen stays the real price. */
export function useAbout(): (yen: Yen) => string {
  const currency = useStore((s) => s.prefs.currency);
  const [rates, setRates] = useState<Rates | null>(null);
  useEffect(() => {
    if (currency === 'JPY') return;
    let here = true;
    void loadRates().then((r) => here && setRates(r));
    return () => {
      here = false;
    };
  }, [currency]);
  return (yen) => {
    if (currency === 'JPY' || !rates) return '';
    const n = yen * rates[currency];
    return `about ${new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: n < 100 ? 2 : 0 }).format(n)}`;
  };
}
