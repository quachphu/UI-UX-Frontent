import { ActivityIndicator, View } from 'react-native';

import { Icon, type IconName } from '@/design/Icon';
import { Press, type PressProps } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius, type ColorName } from '@/design/tokens';

export type ButtonType = 'primary' | 'secondary' | 'tertiary' | 'error';

type Look = { bg?: ColorName; down?: ColorName; off?: ColorName; text: ColorName; icon: ColorName };
const looks: Record<ButtonType, Look> = {
  primary: { bg: 'actionPrimary', down: 'actionPrimaryClick', off: 'actionPrimaryDisabled', text: 'textOnAction', icon: 'iconOnAction' },
  secondary: { bg: 'actionSecondary', down: 'actionSecondaryClick', off: 'actionSecondary', text: 'textPrimary', icon: 'iconDefault' },
  tertiary: { down: 'surfaceSecondary', text: 'textInfo', icon: 'iconInfo' },
  error: { bg: 'actionError', down: 'actionErrorHover', off: 'actionErrorDisabled', text: 'textOnAction', icon: 'iconOnAction' },
};

type Props = Omit<PressProps, 'children'> & { label: string; type?: ButtonType; icon?: IconName; busy?: boolean };

export function Button({ label, type = 'primary', icon, busy, disabled, style, ...rest }: Props) {
  const { c } = useTheme();
  const look = looks[type];
  const off = disabled || busy;
  return (
    <Press
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      {...rest}
      disabled={off}
      pressedStyle={look.down && { backgroundColor: c[look.down] }}
      style={[
        { minHeight: 48, paddingVertical: 12, paddingHorizontal: 12, borderRadius: radius.r12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
        look.bg && { backgroundColor: c[off && look.off ? look.off : look.bg] },
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={c[look.icon]} /> : icon && <Icon name={icon} size={20} color={off ? 'iconDisabled' : look.icon} tint={off && type === 'primary' ? c.iconOnAction : undefined} />}
      <T v="16B" color={off && type !== 'primary' && type !== 'error' ? 'textPrimaryDisabled' : look.text} style={{ flexShrink: 1, textAlign: 'center' }}>
        {label}
      </T>
    </Press>
  );
}

export function SmallButton({ label, type = 'secondary', icon, disabled, style, ...rest }: Props) {
  const { c } = useTheme();
  const look = looks[type];
  return (
    <Press
      hitSlop={6}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      {...rest}
      disabled={disabled}
      pressedStyle={look.down && { backgroundColor: c[look.down] }}
      style={[
        { minHeight: 36, paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.r8, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
        look.bg && { backgroundColor: c[look.bg] },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={16} color={look.icon} />}
      <T v="14B" color={disabled ? 'textPrimaryDisabled' : look.text}>
        {label}
      </T>
    </Press>
  );
}

/** Round white button that sits on a photo. */
export function RoundButton({ icon, label, ...rest }: Omit<PressProps, 'children'> & { icon: IconName; label: string }) {
  const { c } = useTheme();
  return (
    <Press
      accessibilityLabel={label}
      {...rest}
      scale={0.92}
      style={[{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }, rest.style]}
    >
      <Icon name={icon} tint={icon.endsWith('-fill') ? c.surfaceAccent : c.iconOnImage} />
    </Press>
  );
}

/** Icon without a background, 44 by 44. */
export function IconButton({ icon, label, dot, size = 24, ...rest }: Omit<PressProps, 'children'> & { icon: IconName; label: string; dot?: boolean; size?: number }) {
  const { c } = useTheme();
  return (
    <Press accessibilityLabel={label} {...rest} scale={0.92} style={[{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }, rest.style]}>
      <Icon name={icon} size={size} color={rest.disabled ? 'iconDisabled' : 'iconDefault'} />
      {dot && <DotMark color={c.surfaceAccent} ring={c.surfaceCanvas} />}
    </Press>
  );
}

function DotMark({ color, ring }: { color: string; ring: string }) {
  return <View style={{ position: 'absolute', top: 9, right: 10, width: 12, height: 12, borderRadius: 6, backgroundColor: color, borderWidth: 2, borderColor: ring }} />;
}
