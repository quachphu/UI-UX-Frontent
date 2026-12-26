import { Linking, Platform } from 'react-native';

import { toast } from '@/components/Toast';

/** Opens the map app of the phone with directions to a place in Japan. */
export function openInMaps(place: string) {
  const q = encodeURIComponent(`${place}, Japan`);
  const url = Platform.OS === 'ios' ? `https://maps.apple.com/?daddr=${q}` : `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  Linking.openURL(url).catch(() => toast('We could not open a map app', { problem: true }));
}

export const openLink = (url: string) => void Linking.openURL(url).catch(() => toast('We could not open the page', { problem: true }));
