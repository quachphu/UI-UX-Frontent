import { useEffect, useEffectEvent, useRef, useState, type ComponentRef, type PropsWithChildren } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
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
  const held = useSharedValue(false);

  // The gesture itself never changes. A new one for every page would drop a finger that is already swiping.
  const hasPrevious = useSharedValue(!!onPrevious);
  const hasNext = useSharedValue(!!onNext);
  useEffect(() => {
    hasPrevious.set(!!onPrevious);
    hasNext.set(!!onNext);
  }, [onPrevious, onNext, hasPrevious, hasNext]);
  const [asked, ask] = useState<{ by: 1 | -1 }>();
  const turn = useEffectEvent((by: 1 | -1) => (by === 1 ? onNext : onPrevious)?.());
  useEffect(() => {
    if (asked) turn(asked.by);
  }, [asked]);

  // The new page comes in from the side that the finger pulled it from.
  useEffect(() => {
    const side = from.get();
    if (!side) return;
    from.set(0);
    // The next swipe has already started: the finger leads.
    if (held.get()) return;
    x.set(side * width * 0.35);
    x.set(withSpring(0, { damping: 30, stiffness: 280, overshootClamping: true }));
  }, [page, from, held, width, x]);

  // A phone drops the tap when a swipe starts. A browser still sends a click at the end, so it is stopped here.
  const swiped = useSharedValue(false);
  const box = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = box.current as unknown as HTMLElement | null;
    const stop = (e: Event) => {
      if (swiped.get()) e.stopPropagation();
    };
    el?.addEventListener('click', stop, true);
    return () => el?.removeEventListener('click', stop, true);
  }, [swiped]);

  const pan = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-14, 14])
    .onBegin(() => swiped.set(false))
    .onStart(() => {
      swiped.set(true);
      held.set(true);
    })
    .onFinalize(() => held.set(false))
    .onUpdate((e) => {
      const open = e.translationX > 0 ? hasPrevious.get() : hasNext.get();
      x.set(open ? e.translationX : e.translationX * 0.15);
    })
    .onEnd((e) => {
      const far = Math.abs(e.translationX) > width * 0.25 || Math.abs(e.velocityX) > 600;
      const by = e.translationX < 0 ? 1 : -1;
      if (!far || !(by === 1 ? hasNext.get() : hasPrevious.get())) {
        x.set(withSpring(0, { damping: 28, stiffness: 300 }));
        return;
      }
      if (reduced) {
        x.set(0);
        scheduleOnRN(ask, { by });
        return;
      }
      x.set(
        withTiming(-by * width, { duration: 160, easing: EASE_OUT }, () => {
          // Also when a quick second swipe cuts this short, so no page is lost.
          from.set(by);
          scheduleOnRN(ask, { by });
        }),
      );
    });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }], opacity: interpolate(Math.abs(x.get()), [0, width], [1, 0.2], Extrapolation.CLAMP) }));
  return (
    <GestureDetector gesture={pan}>
      {/* This box takes the touches and stays still. A box that slides away would miss a quick second swipe. */}
      <View ref={box} collapsable={false} style={{ flexGrow: 1 }}>
        <Animated.View style={[{ gap: 16, flexGrow: 1 }, move]}>{children}</Animated.View>
      </View>
    </GestureDetector>
  );
}
