import { useEffect, type PropsWithChildren } from 'react';
import { useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { EASE_OUT } from '@/design/motion';

/** Swipe left or right to the next or the previous page, for example from day 2 to day 3. */
export function SwipePages({ page, onPrevious, onNext, children }: PropsWithChildren<{ page: string | number; onPrevious?: () => void; onNext?: () => void }>) {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const from = useSharedValue(0);
  const hasPrevious = !!onPrevious;
  const hasNext = !!onNext;
  const turn = (by: 1 | -1) => (by === 1 ? onNext : onPrevious)?.();

  // The new page comes in from the side that the finger pulled it from.
  useEffect(() => {
    const side = from.get();
    if (!side) return;
    from.set(0);
    x.set(side * width * 0.35);
    x.set(withSpring(0, { damping: 30, stiffness: 280, overshootClamping: true }));
  }, [page, from, width, x]);

  const pan = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-14, 14])
    .onUpdate((e) => {
      const open = e.translationX > 0 ? hasPrevious : hasNext;
      x.set(open ? e.translationX : e.translationX * 0.15);
    })
    .onEnd((e) => {
      const far = Math.abs(e.translationX) > width * 0.25 || Math.abs(e.velocityX) > 600;
      const by = e.translationX < 0 ? 1 : -1;
      if (!far || !(by === 1 ? hasNext : hasPrevious)) {
        x.set(withSpring(0, { damping: 28, stiffness: 300 }));
        return;
      }
      if (reduced) {
        x.set(0);
        scheduleOnRN(turn, by);
        return;
      }
      x.set(
        withTiming(-by * width, { duration: 160, easing: EASE_OUT }, (done) => {
          if (!done) return;
          from.set(by);
          scheduleOnRN(turn, by);
        }),
      );
    });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }], opacity: interpolate(Math.abs(x.get()), [0, width], [1, 0.2], Extrapolation.CLAMP) }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[{ gap: 16, flexGrow: 1 }, move]}>{children}</Animated.View>
    </GestureDetector>
  );
}
