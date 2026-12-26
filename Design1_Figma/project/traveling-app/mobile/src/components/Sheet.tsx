import { useEffect, useRef, useState, type ComponentRef, type PropsWithChildren } from 'react';
import { AccessibilityInfo, BackHandler, Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Col, Row } from '@/design/layout';
import { duration, EASE_SHEET, sheetSpring } from '@/design/motion';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { IconButton } from './buttons';

type Props = PropsWithChildren<{ open: boolean; onClose: () => void; title: string; gap?: number }>;

/**
 * Sheet over the lower part of a screen. It closes on the cross, a tap outside,
 * a swipe down and the Android back button.
 */
export function Sheet({ open, onClose, title, gap = 16, children }: Props) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  if (!mounted) return null;
  return (
    <SheetBody open={open} onClose={onClose} onGone={() => setMounted(false)} title={title} gap={gap}>
      {children}
    </SheetBody>
  );
}

function SheetBody({ open, onClose, onGone, title, gap, children }: Props & { onGone: () => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: screen } = useWindowDimensions();
  const reduced = useReducedMotion();
  const height = useSharedValue(screen);
  const y = useSharedValue(reduced ? 0 : screen);
  const dim = useSharedValue(0);
  const first = useRef<ComponentRef<typeof View>>(null);
  const goneRef = useRef(onGone);
  useEffect(() => {
    goneRef.current = onGone;
  });

  useEffect(() => {
    if (open) {
      dim.set(withTiming(1, { duration: duration.sheet }));
      if (!reduced) y.set(withSpring(0, { ...sheetSpring, overshootClamping: true }));
      return;
    }
    const gone = () => goneRef.current();
    dim.set(
      withTiming(0, { duration: duration.sheet }, (done) => {
        'worklet';
        if (done) scheduleOnRN(gone);
      }),
    );
    if (!reduced) y.set(withTiming(height.get(), { duration: duration.sheet, easing: EASE_SHEET }));
  }, [open, reduced, dim, y, height]);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [open, onClose]);

  useEffect(() => {
    if (!open || Platform.OS === 'web') return;
    const t = setTimeout(() => {
      if (first.current) AccessibilityInfo.sendAccessibilityEvent(first.current as never, 'focus');
    }, 350);
    return () => clearTimeout(t);
  }, [open]);

  const pan = Gesture.Pan()
    .activeOffsetY(8)
    .failOffsetY(-8)
    .onUpdate((e) => {
      y.set(Math.max(0, e.translationY));
    })
    .onEnd((e) => {
      if (e.translationY > height.get() * 0.3 || e.velocityY > 800) scheduleOnRN(onClose);
      else y.set(withSpring(0, { ...sheetSpring, velocity: e.velocityY }));
    });

  const move = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }], opacity: reduced ? dim.get() : 1 }));
  const shade = useAnimatedStyle(() => ({ opacity: dim.get() }));

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 10 }]} accessibilityViewIsModal pointerEvents={open ? 'auto' : 'none'} testID="sheet">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.overlayLg }, shade]}>
        <View style={{ flex: 1 }} onStartShouldSetResponder={() => true} onResponderRelease={onClose} accessible={false} testID="sheet-shade" />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS !== 'web'} pointerEvents="box-none" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View
          onLayout={(e) => height.set(e.nativeEvent.layout.height)}
          style={[
            { width: '100%', maxWidth: 600, alignSelf: 'center', maxHeight: screen * 0.9, backgroundColor: c.surfaceCanvas, borderTopLeftRadius: radius.r24, borderTopRightRadius: radius.r24, paddingBottom: Math.max(insets.bottom, 16) },
            move,
          ]}
        >
          <GestureDetector gesture={pan}>
            <View collapsable={false}>
              <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginTop: 8, backgroundColor: c.borderTertiary }} />
              <Row justify="space-between" style={{ paddingLeft: 16, paddingRight: 8, paddingTop: 8 }}>
                <View ref={first} accessible style={{ flex: 1 }}>
                  <T v="20B">{title}</T>
                </View>
                <IconButton icon="x" label="Close" testID="sheet-close" onPress={onClose} />
              </Row>
            </View>
          </GestureDetector>
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }}>
            <Col gap={gap} style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 }}>
              {children}
            </Col>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
