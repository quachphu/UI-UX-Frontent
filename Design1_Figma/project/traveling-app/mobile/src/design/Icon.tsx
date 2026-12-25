import { memo } from 'react';
import Svg, { Path } from 'react-native-svg';

import { iconPaths, type IconName } from './icon-paths';
import { useTheme } from './theme';
import type { ColorName } from './tokens';

type Props = { name: IconName; size?: number; color?: ColorName; tint?: string };

export const Icon = memo(function Icon({ name, size = 24, color = 'iconDefault', tint }: Props) {
  const { c } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" aria-hidden>
      <Path d={iconPaths[name]} fill={tint ?? c[color]} />
    </Svg>
  );
});

export type { IconName };
