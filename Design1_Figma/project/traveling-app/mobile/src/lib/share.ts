import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { Platform, Share } from 'react-native';

import { toast } from '@/components/Toast';

const site = process.env.EXPO_PUBLIC_SITE_HOST;
/** Link that opens the app on an invitation. In Expo Go it opens Expo Go. */
export const inviteLink = (code: string) => (site ? `https://${site}/join/${code}` : Linking.createURL(`/join/${code}`));

export async function copy(text: string, done = 'Link copied') {
  await Clipboard.setStringAsync(text);
  toast(done);
}

export async function shareText(text: string) {
  try {
    if (Platform.OS === 'web' && !navigator.share) return await copy(text, 'Copied');
    await Share.share({ message: text });
  } catch {
    // The person closed the share window. Nothing to do.
  }
}

export const shareInvite = (name: string, code: string) => shareText(`Join "${name}" on Tomotabi. Code: ${code}\n${inviteLink(code)}`);
