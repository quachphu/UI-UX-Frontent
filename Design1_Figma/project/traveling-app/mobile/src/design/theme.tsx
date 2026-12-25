import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { darkColors, lightColors, type Colors } from './tokens';

export type Appearance = 'light' | 'dark' | 'system';
type Theme = { c: Colors; dark: boolean };

const ThemeContext = createContext<Theme>({ c: lightColors, dark: false });

export function ThemeProvider({ appearance, children }: PropsWithChildren<{ appearance: Appearance }>) {
  const phone = useColorScheme();
  const dark = appearance === 'system' ? phone === 'dark' : appearance === 'dark';
  const value = useMemo(() => ({ c: dark ? darkColors : lightColors, dark }), [dark]);
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export const useTheme = () => useContext(ThemeContext);

/** Each day of a trip has its own line color. It always comes with a number, never alone. */
export type DayNumber = number;
const lineKeys = ['lineDay1', 'lineDay2', 'lineDay3', 'lineDay4', 'lineDay5'] as const;
const bandKeys = ['lineDay1Band', 'lineDay2Band', 'lineDay3Band', 'lineDay4Band', 'lineDay5Band'] as const;
const memberKeys = ['member1', 'member2', 'member3', 'member4', 'member5'] as const;
const pick = <T,>(keys: readonly T[], n: number): T => keys[(((n - 1) % keys.length) + keys.length) % keys.length] as T;

export const lineColor = (c: Colors, day: DayNumber) => c[pick(lineKeys, day)];
export const bandColor = (c: Colors, day: DayNumber) => c[pick(bandKeys, day)];
/** Yellow (day 4) needs dark text to stay readable. */
export const onBandColor = (c: Colors, day: DayNumber) => (pick(bandKeys, day) === 'lineDay4Band' ? c.textOnWarning : c.textOnAction);
export const memberColor = (c: Colors, slot: number) => c[pick(memberKeys, slot)];
