import { Image, type ImageProps } from 'expo-image';

import { useFileUrl } from '@/data/cloud/files';

/** A photo from this phone or from a trip. */
export function FileImage({ uri, ...rest }: { uri: string } & Omit<ImageProps, 'source'>) {
  const url = useFileUrl(uri);
  return <Image {...rest} source={url ? { uri: url } : undefined} />;
}
