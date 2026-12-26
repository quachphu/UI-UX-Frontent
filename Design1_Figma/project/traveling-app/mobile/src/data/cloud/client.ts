import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
/** The publishable key. It is made to be public: the access rules in the database protect the data. */
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

/** True when this build has a server. Without it the app runs on the sample trips only. */
export const cloudReady = !!url && !!key;

const SIZE = 1800;
const names = (k: string, n: number) => Array.from({ length: n }, (_, i) => `${k}.${i}`);

/** Keeps the sign in inside the keychain of the phone. One entry holds about 2 KB, so long values are cut in parts. */
export const secureStorage = {
  async getItem(k: string): Promise<string | null> {
    const n = Number(await SecureStore.getItemAsync(`${k}.n`));
    if (!n) return null;
    const parts = await Promise.all(names(k, n).map((x) => SecureStore.getItemAsync(x)));
    return parts.some((p) => p === null) ? null : parts.join('');
  },
  async setItem(k: string, value: string): Promise<void> {
    const old = Number(await SecureStore.getItemAsync(`${k}.n`));
    const n = Math.ceil(value.length / SIZE);
    await Promise.all(names(k, n).map((x, i) => SecureStore.setItemAsync(x, value.slice(i * SIZE, (i + 1) * SIZE))));
    await SecureStore.setItemAsync(`${k}.n`, String(n));
    await Promise.all(
      names(k, old || 0)
        .slice(n)
        .map((x) => SecureStore.deleteItemAsync(x)),
    );
  },
  async removeItem(k: string): Promise<void> {
    const n = Number(await SecureStore.getItemAsync(`${k}.n`));
    await Promise.all([`${k}.n`, ...names(k, n || 0)].map((x) => SecureStore.deleteItemAsync(x)));
  },
};

let client: SupabaseClient | undefined;

/** The connection to the server. Only call it when cloudReady is true. */
export function cloud(): SupabaseClient {
  if (client) return client;
  if (!url || !key) throw new Error('This build has no server. See .env.example.');
  client = createClient(url, key, {
    auth: { storage: Platform.OS === 'web' ? undefined : secureStorage, storageKey: 'tomotabi-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'pkce' },
  });
  if (Platform.OS !== 'web') {
    AppState.addEventListener('change', (s) => {
      if (s === 'active') void client?.auth.startAutoRefresh();
      else void client?.auth.stopAutoRefresh();
    });
  }
  return client;
}
