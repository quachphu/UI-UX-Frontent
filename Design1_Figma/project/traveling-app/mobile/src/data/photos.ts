import type { PhotoKey } from '@/domain/types';

export const photos: Record<PhotoKey, number> = {
  kyoto: require('@assets/images/kyoto.webp'),
  kanazawa: require('@assets/images/kanazawa.webp'),
  naoshima: require('@assets/images/naoshima.webp'),
  nikko: require('@assets/images/nikko.webp'),
  museum: require('@assets/images/museum.webp'),
  coast: require('@assets/images/coast.webp'),
  soba: require('@assets/images/soba.webp'),
};
