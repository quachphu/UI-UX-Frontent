import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { newId } from './store';

/** Copies a picked file into the app, because picked files are temporary. The folder is private to this app. */
export function keepFile(uri: string, name: string): string {
  if (Platform.OS === 'web') return uri;
  const folder = new Directory(Paths.document, 'files');
  if (!folder.exists) folder.create({ intermediates: true });
  const end = /\.\w{2,5}$/.exec(name)?.[0] ?? '.jpg';
  const to = new File(folder, `${newId()}${end}`);
  new File(uri).copySync(to);
  return to.uri;
}

export function dropFile(uri: string | undefined) {
  if (!uri || Platform.OS === 'web') return;
  const f = new File(uri);
  if (f.exists) f.delete();
}
