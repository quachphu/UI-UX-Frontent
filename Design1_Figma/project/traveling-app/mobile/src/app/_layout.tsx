import { useFonts } from 'expo-font';
import { Stack, useSegments, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastHost } from '@/components/Toast';
import { useWatchNetwork } from '@/data/network';
import { useStore } from '@/data/store';
import { useCloudSync } from '@/data/cloud/sync';
import { fonts } from '@/design/Text';
import { ThemeProvider, useTheme } from '@/design/theme';
import { AppLock } from '@/features/AppLock';

export { ErrorScreen as ErrorBoundary } from '@/features/ErrorScreen';

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const appearance = useStore((s) => s.prefs.appearance);
  const ready = useReady();
  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <ThemeProvider appearance={appearance}>
            <App />
          </ThemeProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function useReady() {
  const [fontsReady, fontError] = useFonts({
    [fonts.R]: require('@assets/fonts/ZenMaruGothic-Regular.ttf'),
    [fonts.M]: require('@assets/fonts/ZenMaruGothic-Medium.ttf'),
    [fonts.B]: require('@assets/fonts/ZenMaruGothic-Bold.ttf'),
  });
  const [stored, setStored] = useState(useStore.persist.hasHydrated());
  useEffect(() => {
    const stop = useStore.persist.onFinishHydration(() => setStored(true));
    // A broken save must never keep the app closed.
    const late = setTimeout(() => setStored(true), 3000);
    return () => {
      stop();
      clearTimeout(late);
    };
  }, []);
  const ready = (fontsReady || !!fontError) && stored;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  return ready;
}

const signedOutRoutes = new Set(['welcome', 'sign-up', 'join']);

/** People who are not signed in only see the welcome, sign up and join screens. */
function useGate() {
  const segments = useSegments();
  const me = useStore((s) => s.me);
  const onboarded = useStore((s) => s.onboarded);
  const first = (segments[0] ?? '') as string;
  useEffect(() => {
    if (!me && !signedOutRoutes.has(first)) router.replace('/welcome');
    else if (me && !onboarded && first !== 'sign-up' && first !== 'join') router.replace('/sign-up/name');
  }, [me, onboarded, first]);
}

const rise = { animation: 'slide_from_bottom' as const };

function App() {
  const { c, dark } = useTheme();
  const reduced = useReducedMotion();
  useGate();
  useWatchNetwork();
  useCloudSync();
  const up = reduced ? { animation: 'fade' as const } : rise;
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.surfaceCanvas }, animation: reduced ? 'fade' : 'default' }}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
        <Stack.Screen name="join/[code]" options={up} />
        <Stack.Screen name="join/scan" options={up} />
        <Stack.Screen name="join/joining" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="trips/new/where" options={up} />
        <Stack.Screen name="trips/new/done" options={{ gestureEnabled: false }} />
        <Stack.Screen name="trips/[id]/invite" options={up} />
        <Stack.Screen name="trips/[id]/add-stop" options={up} />
        <Stack.Screen name="trips/[id]/finished" options={{ animation: 'fade' }} />
        <Stack.Screen name="trips/[id]/day/[n]/edit" options={up} />
        <Stack.Screen name="stops/[id]/tickets" options={up} />
        <Stack.Screen name="stops/[id]/directions" options={up} />
        <Stack.Screen name="stops/[id]/stamp" options={up} />
        <Stack.Screen name="pay" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="cards/new" options={up} />
        <Stack.Screen name="chats/new" options={up} />
        <Stack.Screen name="chats/[id]/vote" options={up} />
        <Stack.Screen name="expenses/new" options={up} />
        <Stack.Screen name="profile/bank" options={up} />
        <Stack.Screen name="help/contact" options={up} />
        <Stack.Screen name="help/emergency" options={up} />
      </Stack>
      <ToastHost />
      <AppLock />
    </>
  );
}
