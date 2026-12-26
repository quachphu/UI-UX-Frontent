import NetInfo from '@react-native-community/netinfo';
import { useEffect } from 'react';
import { create } from 'zustand';

import { sendWaiting } from './actions';

type Net = { phone: boolean; tryOffline: boolean; savedAt: number };
/** Is there internet? "tryOffline" lets people see what the app does without it. */
const useNet = create<Net>(() => ({ phone: true, tryOffline: false, savedAt: Date.now() }));

export const useOnline = () => useNet((s) => s.phone && !s.tryOffline);
export const useSavedAt = () => useNet((s) => s.savedAt);
export const useTryOffline = () => useNet((s) => s.tryOffline);
export const isOnline = () => useNet.getState().phone && !useNet.getState().tryOffline;

const update = (next: Partial<Net>) => {
  const was = isOnline();
  useNet.setState(next);
  if (was && !isOnline()) useNet.setState({ savedAt: Date.now() });
  if (!was && isOnline()) {
    sendWaiting();
    listeners.forEach((fn) => fn());
  }
};
const listeners = new Set<() => void>();
export const onBackOnline = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
export const setTryOffline = (on: boolean) => update({ tryOffline: on });

export async function checkConnection(): Promise<boolean> {
  const s = await NetInfo.fetch();
  update({ phone: s.isConnected !== false, tryOffline: false });
  return isOnline();
}

export function useWatchNetwork() {
  useEffect(() => {
    // Messages that still waited when the app was closed.
    if (isOnline()) sendWaiting();
    return NetInfo.addEventListener((s) => update({ phone: s.isConnected !== false }));
  }, []);
}
