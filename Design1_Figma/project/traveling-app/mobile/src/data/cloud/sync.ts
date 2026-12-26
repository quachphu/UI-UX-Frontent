import { useEffect } from 'react';
import { AppState } from 'react-native';

import { toast } from '@/components/Toast';
import { report } from '@/lib/report';
import { isOnline, onBackOnline } from '../network';
import type { Op } from '../state';
import { change, read, useStore } from '../store';
import { cloud, cloudReady } from './client';
import { withFiles } from './files';
import { isLasting, merge, readAnswer, toRequest } from './wire';

const inCloud = () => cloudReady && read().mode === 'cloud' && !!read().me;

async function run(op: Op): Promise<{ code?: string; status?: number; message: string } | null> {
  const r = toRequest(await withFiles(op));
  const db = cloud();
  if (r.do === 'rpc') {
    const { error, status } = await db.rpc(r.fn, r.args);
    return error && { ...error, status };
  }
  const table = db.from(r.table);
  const { error, status } = await (r.do === 'insert' ? table.insert(r.row) : r.do === 'update' ? table.update(r.row).match(r.match) : table.delete().match(r.match));
  // The same row again: an earlier try did arrive, only the answer was lost.
  if (r.do === 'insert' && error?.code === '23505') return null;
  return error && { ...error, status };
}

/** Words for the rules of the server. */
const refused: Record<string, string> = {
  last_organizer: 'A trip needs one organizer. Make someone else an organizer first',
  stop_has_paid_tickets: 'This stop has paid tickets. Ask for a refund first',
  day_has_stops: 'A day with stops would fall away. Move its stops first',
  something_is_booked: 'Something on this trip is booked, so the dates stay',
  vote_is_closed: 'The vote has already closed',
  too_late_for_a_refund: 'The last day for a free refund is over',
  too_many_trips: 'You made many trips today. Try again tomorrow',
};

let flushing: Promise<boolean> | null = null;
let retry: ReturnType<typeof setTimeout> | undefined;

/** Sends what waits, in order. True when nothing is left. */
export function flush(): Promise<boolean> {
  flushing ??= send().finally(() => void (flushing = null));
  return flushing;
}

async function send(): Promise<boolean> {
  clearTimeout(retry);
  while (inCloud() && isOnline()) {
    const op = read().outbox[0];
    if (!op) return true;
    const error = await run(op).catch((e: unknown) => ({ message: String(e) }) as { code?: string; status?: number; message: string });
    const messageId = op.kind === 'upsert' && op.table === 'messages' ? String(op.row.id) : undefined;
    if (!error || isLasting(error)) {
      change((s) => {
        s.outbox = s.outbox.filter((x) => x.id !== op.id);
        const m = s.data.messages.find((x) => x.id === messageId);
        if (m) m.state = error ? 'failed' : 'sent';
      });
      if (error) {
        report(new Error(`The server refused ${op.kind === 'rpc' ? op.fn : op.table}: ${error.message}`));
        if (!messageId) toast(refused[error.message] ?? 'That change could not be saved. This is how it is now', { problem: true });
      }
      continue;
    }
    const tries = op.tries + 1;
    change((s) => {
      const x = s.outbox.find((y) => y.id === op.id);
      if (x) x.tries = tries;
    });
    retry = setTimeout(() => void refresh(), Math.min(60_000, 1000 * 2 ** tries));
    return false;
  }
  return !read().outbox.length;
}

let pulling: Promise<void> | null = null;

/** Sends what waits, then gets the newest state. Does nothing in the sample. */
export function refresh(): Promise<void> {
  if (!inCloud()) return Promise.resolve();
  pulling ??= pull().finally(() => void (pulling = null));
  return pulling;
}

async function pull() {
  // Something changed on the phone while we asked? Then the answer is old: send that first and ask again.
  for (let i = 0; i < 3; i++) {
    if (!(await flush())) return;
    const { data, error } = await cloud().rpc('my_data');
    if (error) return report(error);
    if (!inCloud()) return;
    if (read().outbox.length) continue;
    try {
      const answer = readAnswer(data);
      change((s) => merge(s, answer));
    } catch (e) {
      report(e);
    }
    return;
  }
}

/** Right after signing in. Someone with a name already finished the first questions on another phone. */
export async function arrive() {
  await refresh();
  change((s) => {
    if (s.me && s.data.people[s.me]?.name) s.onboarded = true;
  });
}

let soon: ReturnType<typeof setTimeout> | undefined;
/** Many small signals make one request. */
export const refreshSoon = () => {
  clearTimeout(soon);
  soon = setTimeout(() => void refresh(), 300);
};

/** Keeps the phone and the server the same while the app is open. */
export function useCloudSync() {
  const me = useStore((s) => (s.mode === 'cloud' ? s.me : null));
  const waiting = useStore((s) => (s.mode === 'cloud' ? s.outbox.length : 0));
  const trips = useStore((s) =>
    s.mode === 'cloud'
      ? s.data.trips
          .map((t) => t.id)
          .sort()
          .join()
      : '',
  );

  useEffect(() => {
    if (!cloudReady || !me) return;
    void refresh();
    const app = AppState.addEventListener('change', (s) => s === 'active' && refreshSoon());
    const net = onBackOnline(refreshSoon);
    return () => {
      app.remove();
      net();
    };
  }, [me]);

  useEffect(() => {
    if (waiting) void flush();
  }, [waiting]);

  useEffect(() => {
    if (!cloudReady || !me) return;
    const db = cloud();
    let stopped = false;
    const topics = [
      `person:${me}`,
      ...trips
        .split(',')
        .filter(Boolean)
        .map((id) => `trip:${id}`),
    ];
    void db.realtime.setAuth().then(() => {
      if (stopped) return;
      for (const t of topics) {
        db.channel(t, { config: { private: true } })
          .on('broadcast', { event: 'changed' }, refreshSoon)
          .subscribe((status, error) => status === 'CHANNEL_ERROR' && error && report(error));
      }
    });
    return () => {
      stopped = true;
      void db.removeAllChannels();
    };
  }, [me, trips]);
}
