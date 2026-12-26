import type { ImageSource } from 'expo-image';
import type { ReactNode } from 'react';

import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { Photo } from './trip';

/** Small picture with a name, a line and a price: 5.3, 5.8 and 6.1. */
export function Result({ image, name, ja, line, tone, foot, right, onPress }: { image: ImageSource | number; name: string; ja?: string; line: string; tone?: 'textAccent'; foot?: ReactNode; right?: ReactNode; onPress: () => void }) {
  return (
    <Row gap={12}>
      <Press scale={0.99} onPress={onPress} accessibilityLabel={[name, line, typeof foot === 'string' ? foot : ''].filter(Boolean).join(', ')} style={{ flex: 1, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Photo source={image} square={96} />
        <Col gap={2} flex={1}>
          <Row gap={8} wrap>
            <T v="18B">{name}</T>
            {ja && (
              <T v="14R" color="textTertiary">
                {ja}
              </T>
            )}
          </Row>
          <T v="14R" color={tone ?? 'textSecondary'}>
            {line}
          </T>
          {typeof foot === 'string' ? <T v="14B">{foot}</T> : foot}
        </Col>
      </Press>
      {right}
    </Row>
  );
}
