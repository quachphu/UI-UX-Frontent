import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/components/buttons';
import { EmptyState } from '@/components/rows';
import { useStore } from '@/data/store';
import { useTheme } from '@/design/theme';

/** Asks for the face, finger or phone code. True when the phone has no lock at all to ask for. */
export async function confirmOwner(reason: string): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  if ((await LocalAuthentication.getEnrolledLevelAsync()) === LocalAuthentication.SecurityLevel.NONE) return true;
  return (await LocalAuthentication.authenticateAsync({ promptMessage: reason })).success;
}

const AWAY = 60_000;

/** Covers the app after one minute away, when "Lock the app" is on. */
export function AppLock() {
  const { c } = useTheme();
  const on = useStore((s) => s.prefs.lock && !!s.me);
  const [locked, setLocked] = useState(on);
  const left = useRef(0);
  const open = useCallback(async () => {
    if (await confirmOwner('Open Tomotabi')) setLocked(false);
  }, []);
  useEffect(() => {
    if (!on) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') left.current = Date.now();
      if (state === 'active' && left.current && Date.now() - left.current > AWAY) setLocked(true);
    });
    return () => sub.remove();
  }, [on]);
  if (!on || !locked) return null;
  return (
    <View accessibilityViewIsModal style={[StyleSheet.absoluteFill, { backgroundColor: c.surfaceCanvas, justifyContent: 'center' }]}>
      <EmptyState icon="lock" title="Tomotabi is locked" text="Use your face, finger or phone code to open it.">
        <Button label="Open" onPress={() => void open()} />
      </EmptyState>
    </View>
  );
}
