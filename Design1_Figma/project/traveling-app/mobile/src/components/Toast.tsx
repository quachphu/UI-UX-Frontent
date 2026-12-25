import { useEffect } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { Icon } from '@/design/Icon';
import { Row } from '@/design/layout';
import { duration } from '@/design/motion';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';

type Action = { label: string; run: () => void };
type Toast = { id: number; text: string; problem?: boolean; action?: Action };

const useToast = create<{ toast: Toast | null }>(() => ({ toast: null }));
let next = 1;

/** Short message at the bottom. It leaves after 2 seconds, or 5 when it offers Undo. */
export function toast(text: string, opts: { problem?: boolean; action?: Action } = {}) {
  useToast.setState({ toast: { id: next++, text, ...opts } });
  AccessibilityInfo.announceForAccessibility?.(text);
}

export function ToastHost() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const now = useToast((s) => s.toast);
  useEffect(() => {
    if (!now) return;
    const t = setTimeout(() => useToast.setState((s) => (s.toast?.id === now.id ? { toast: null } : s)), now.action ? 5000 : duration.toastStay + duration.toast);
    return () => clearTimeout(t);
  }, [now]);
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 72, alignItems: 'center' }}>
      {now && (
        <Animated.View key={now.id} entering={reduced ? FadeIn : SlideInDown.duration(duration.toast)} exiting={reduced ? FadeOut : SlideOutDown.duration(duration.toast)} style={{ width: '100%', maxWidth: 568 }}>
          <Row testID="toast" gap={12} style={{ borderRadius: radius.r12, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: c.surfaceInverted }}>
            <Icon name={now.problem ? 'warning-circle' : 'check-circle-fill'} size={20} color="iconInverted" />
            <T v="14B" color="textInverted" style={{ flex: 1 }}>
              {now.text}
            </T>
            {now.action && (
              <Press
                hitSlop={12}
                accessibilityLabel={now.action.label}
                onPress={() => {
                  now.action?.run();
                  useToast.setState({ toast: null });
                }}
              >
                <T v="14B" color="textInfoInverted">
                  {now.action.label}
                </T>
              </Press>
            )}
          </Row>
        </Animated.View>
      )}
    </View>
  );
}
