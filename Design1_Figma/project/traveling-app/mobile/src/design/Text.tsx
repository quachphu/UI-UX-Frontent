import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from './theme';
import type { ColorName } from './tokens';

export const fonts = { R: 'ZenMaruGothic-Regular', M: 'ZenMaruGothic-Medium', B: 'ZenMaruGothic-Bold' } as const;

const lineHeights = { 60: 64, 48: 56, 36: 44, 30: 40, 24: 32, 20: 28, 18: 28, 16: 24, 14: 20, 12: 16 } as const;
type Size = keyof typeof lineHeights;
/** Size and weight as in Figma: "24B" is Heading 5, "14R" is Body 6. */
export type TextVariant = `${Size}${keyof typeof fonts}`;

export function textStyle(variant: TextVariant): TextStyle {
  const size = Number(variant.slice(0, -1)) as Size;
  return { fontFamily: fonts[variant.slice(-1) as keyof typeof fonts], fontSize: size, lineHeight: lineHeights[size] };
}

type Props = TextProps & { v?: TextVariant; color?: ColorName; center?: boolean; tint?: string };

/** All text in the app goes through here, so the font, the sizes and large phone text always work. */
export function T({ v = '16R', color = 'textPrimary', tint, center, style, ...rest }: Props) {
  const { c } = useTheme();
  const large = Number(v.slice(0, -1)) >= 20;
  return (
    <RNText
      maxFontSizeMultiplier={large ? 1.5 : 2}
      accessibilityRole={large ? 'header' : undefined}
      {...rest}
      style={[textStyle(v), { color: tint ?? c[color] }, center && { textAlign: 'center' }, style]}
    />
  );
}

/** The browser draws its own box around a field. Our fields have their own. */
export const noOutline = { outlineStyle: 'none' as 'solid', outlineWidth: 0 };
