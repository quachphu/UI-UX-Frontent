import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { current, isDraft } from 'immer';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { initialState, type Op, type State } from './state';

export const newId = () => Crypto.randomUUID();

/**
 * One store for the whole app, saved on the phone. Screens read from here only, so everything
 * works without internet. In cloud mode each change is also put in the outbox, and sync.ts
 * sends it to the server.
 */
export const useStore = create<State>()(
  persist(immer(initialState), {
    name: 'tomotabi',
    version: 1,
    storage: createJSONStorage(() => AsyncStorage),
    merge: (saved, now) => {
      const old = (saved ?? {}) as Partial<State>;
      return { ...now, ...old, data: { ...now.data, ...old.data }, profile: { ...now.profile, ...old.profile }, prefs: { ...now.prefs, ...old.prefs, notify: { ...now.prefs.notify, ...old.prefs?.notify } } };
    },
  }),
);

type NewOp = Op extends infer O ? (O extends Op ? Omit<O, 'id' | 'at' | 'tries'> : never) : never;

/** Change the state. Pass what the server has to know as the second value. */
export function change(fn: (s: State) => void, ops: (s: State) => NewOp[] = () => []) {
  useStore.setState((s) => {
    fn(s);
    if (s.mode !== 'cloud') return;
    for (const op of ops(s)) {
      const plain = { ...op, id: newId(), at: new Date().toISOString(), tries: 0 } as Op;
      if (plain.kind === 'upsert' && isDraft(plain.row)) plain.row = current(plain.row) as Record<string, unknown>;
      // Settings and "read" marks are sent whole, so only the newest one that waits is needed.
      if (plain.kind === 'upsert' && plain.table === 'accounts') s.outbox = s.outbox.filter((x) => x.kind !== 'upsert' || x.table !== 'accounts' || x.tries > 0);
      if (plain.kind === 'rpc' && plain.fn === 'mark_read') s.outbox = s.outbox.filter((x) => x.kind !== 'rpc' || x.fn !== 'mark_read' || x.args.chat_id !== plain.args.chat_id || x.tries > 0);
      s.outbox.push(plain);
    }
  });
}

export const read = () => useStore.getState();
/** The current time. On the sample trip the clock can be moved to a travel day. */
export const now = () => new Date(Date.now() + read().clockShift);
export const isSample = () => read().mode === 'sample';
