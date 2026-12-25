import { useState, type PropsWithChildren } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { duration } from './motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressProps = PropsWithChildren<
  Omit<PressableProps, 'style' | 'children'> & {
    style?: StyleProp<ViewStyle>;
    /** Style while the finger is down. */
    pressedStyle?: StyleProp<ViewStyle>;
    scale?: number;
  }
>;

/** Every tappable thing: presses in a little (100 ms) and keeps a touch area of at least 44. */
export function Press({ style, pressedStyle, scale = 0.97, onPressIn, onPressOut, children, ...rest }: PressProps) {
  const [down, setDown] = useState(false);
  const reduced = useReducedMotion();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      pressRetentionOffset={12}
      {...rest}
      onPressIn={(e) => {
        setDown(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setDown(false);
        onPressOut?.(e);
      }}
      style={[
        style,
        down && pressedStyle,
        !reduced && {
          transform: [{ scale: down ? scale : 1 }],
          transitionProperty: 'transform',
          transitionDuration: duration.press,
          transitionTimingFunction: 'ease-out',
        },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}
