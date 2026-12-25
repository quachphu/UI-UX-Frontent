import { View, type ViewProps, type ViewStyle } from 'react-native';

import { useTheme } from './theme';
import { radius } from './tokens';

type BoxProps = ViewProps & {
  gap?: number;
  p?: number;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  flex?: number;
  wrap?: boolean;
};

export function Col({ gap, p, align, justify, flex, wrap, style, ...rest }: BoxProps) {
  return <View {...rest} style={[{ gap, padding: p, alignItems: align, justifyContent: justify, flex }, wrap && { flexWrap: 'wrap' }, style]} />;
}

export function Row({ align = 'center', ...rest }: BoxProps) {
  return <Col align={align} {...rest} style={[{ flexDirection: 'row' }, rest.style]} />;
}

/** White block with round corners. */
export function Card({ style, gap = 8, p = 16, ...rest }: BoxProps) {
  const { c } = useTheme();
  return <Col gap={gap} p={p} {...rest} style={[{ backgroundColor: c.surfacePrimary, borderRadius: radius.r16 }, style]} />;
}
