import { File } from 'expo-file-system';
import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { report } from '@/lib/report';
import type { Op } from '../state';
import { cloud, cloudReady } from './client';

const BUCKET = 'trip-files';
const MARK = 'file:trip/';
const types: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', pdf: 'application/pdf' };
const isLocal = (uri: unknown): uri is string => typeof uri === 'string' && !uri.startsWith(MARK) && /^(file|content|blob|data):/.test(uri);

/** Sends a file from this phone and returns the name that everyone in the chat can open. */
async function upload(uri: string, folder: string, id: string): Promise<string> {
  const end = /\.(\w{3,4})$/.exec(uri)?.[1]?.toLowerCase() ?? 'jpg';
  const path = `${folder}/${id}.${end in types ? end : 'jpg'}`;
  const bytes = Platform.OS === 'web' ? await (await fetch(uri)).arrayBuffer() : await new File(uri).arrayBuffer();
  const { error } = await cloud()
    .storage.from(BUCKET)
    .upload(path, bytes, { contentType: types[end] ?? 'image/jpeg' });
  // The same file again: an earlier try did arrive.
  if (error && !/exists/i.test(error.message)) throw error;
  return MARK + path;
}

/** Photos and receipts go first, then the message or expense that shows them. */
export async function withFiles(op: Op): Promise<Op> {
  if (op.kind === 'upsert' && op.table === 'messages') {
    const card = op.row.card as { type?: string; uri?: string } | null;
    if (card?.type === 'photo' && isLocal(card.uri)) return { ...op, row: { ...op.row, card: { ...card, uri: await upload(card.uri, String(op.row.chatId), String(op.row.id)) } } };
  }
  if (op.kind === 'rpc' && op.fn === 'save_expense') {
    const expense = op.args.expense as { receipt?: string; tripId: string; id: string };
    if (isLocal(expense.receipt)) return { ...op, args: { expense: { ...expense, receipt: await upload(expense.receipt, expense.tripId, `${expense.id}-${op.id.slice(0, 8)}`) } } };
  }
  return op;
}

const links = new Map<string, string>();
const listeners = new Set<() => void>();
const listen = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};
const HOUR = 3600;

function setLink(path: string, url: string | undefined) {
  if (url) links.set(path, url);
  else links.delete(path);
  listeners.forEach((tell) => tell());
}

/** A link to show a file. Files of a trip get a link that works for an hour, everything else is used as it is. */
export function useFileUrl(uri: string | undefined): string | undefined {
  const path = uri?.startsWith(MARK) ? uri.slice(MARK.length) : undefined;
  const get = () => (path ? links.get(path) : undefined);
  const link = useSyncExternalStore(listen, get, get);
  useEffect(() => {
    if (!path || link || !cloudReady) return;
    void cloud()
      .storage.from(BUCKET)
      .createSignedUrl(path, HOUR)
      .then(({ data, error }) => {
        if (error) return report(error);
        setLink(path, data.signedUrl);
        // A few minutes before it ends, so a new one is made in time.
        setTimeout(() => setLink(path, undefined), (HOUR - 300) * 1000);
      });
  }, [path, link]);
  return path ? link : uri;
}
