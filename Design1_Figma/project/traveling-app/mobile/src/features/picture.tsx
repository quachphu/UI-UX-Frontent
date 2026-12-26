import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';

import { ListRow } from '@/components/rows';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Avatar } from '@/components/trip';
import { keepFile } from '@/data/files';
import { useStore } from '@/data/store';

export type Picked = { uri: string; name: string };

/** 12.17: take a photo, choose a photo, or choose a file. */
export function useFilePicker(onPick: (file: Picked) => void, opts: { files?: boolean; title?: string } = {}) {
  const [open, setOpen] = useState(false);
  const photo = async (camera: boolean) => {
    setOpen(false);
    const allowed = camera ? await ImagePicker.requestCameraPermissionsAsync() : { granted: true };
    if (!allowed.granted) return toast('Turn on the camera in the phone settings', { problem: true });
    const r = camera ? await ImagePicker.launchCameraAsync({ quality: 0.7 }) : await ImagePicker.launchImageLibraryAsync({ quality: 0.7, mediaTypes: ['images'] });
    const a = r.canceled ? undefined : r.assets[0];
    if (a) onPick({ uri: keepFile(a.uri, a.fileName ?? 'photo.jpg'), name: a.fileName ?? 'Photo' });
  };
  const file = async () => {
    setOpen(false);
    const r = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
    const a = r.canceled ? undefined : r.assets[0];
    if (!a) return;
    if ((a.size ?? 0) > 20 * 1024 * 1024) return toast('The file is larger than 20 MB', { problem: true });
    onPick({ uri: keepFile(a.uri, a.name), name: a.name });
  };
  const sheet = (
    <Sheet open={open} onClose={() => setOpen(false)} title={opts.title ?? 'Add a photo or file'} gap={4}>
      <ListRow icon="camera" title="Take a photo" subtitle="With this phone" onPress={() => void photo(true)} />
      <ListRow icon="image" title="Choose a photo" subtitle="From your pictures" onPress={() => void photo(false)} />
      {opts.files !== false && <ListRow icon="file-text" title="Choose a file" subtitle="PDF, up to 20 MB" onPress={() => void file()} />}
    </Sheet>
  );
  return { sheet, open: () => setOpen(true) };
}

export const usePicture = (onPick: (uri: string) => void) => useFilePicker((f) => onPick(f.uri), { files: false, title: 'Your picture' });

/** My own picture, or my first letter. */
export function MyPicture({ name, size = 40 }: { name: string; size?: 40 | 56 }) {
  const uri = useStore((s) => s.profile.photo);
  if (uri) return <Image source={{ uri }} accessibilityLabel="Your picture" style={{ width: size, height: size, borderRadius: size / 2 }} />;
  return <Avatar person={{ id: 'me', name, slot: 1 }} size={size} />;
}
