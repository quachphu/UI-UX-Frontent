import * as Haptics from 'expo-haptics';
import { useEffect, type ReactNode } from 'react';
import { PixelRatio, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/design/Icon';

const tick = () => void Haptics.selectionAsync().catch(() => {});

type Props = { ids: string[]; onOrder: (ids: string[]) => void; label: (id: string) => string; row: (id: string, handle: ReactNode) => ReactNode };

/** A list to drag into a new order. Screen readers move a row up or down with an action instead. */
export function SortableList({ ids, onOrder, label, row }: Props) {
  const height = Math.round(80 * Math.min(1.5, Math.max(1, PixelRatio.getFontScale())));
  const order = useSharedValue(ids);
  const key = ids.join(' ');
  useEffect(() => {
    order.set(key.split(' ').filter(Boolean));
  }, [key, order]);
  return (
    <View style={{ height: ids.length * height }}>
      {[...ids].sort().map((id) => (
        <SortRow key={id} id={id} order={order} height={height} count={ids.length} onOrder={onOrder} label={label(id)}>
          {(handle) => row(id, handle)}
        </SortRow>
      ))}
    </View>
  );
}

function SortRow({
  id,
  order,
  height,
  count,
  onOrder,
  label,
  children,
}: {
  id: string;
  order: SharedValue<string[]>;
  height: number;
  count: number;
  onOrder: (ids: string[]) => void;
  label: string;
  children: (handle: ReactNode) => ReactNode;
}) {
  const reduced = useReducedMotion();
  const held = useSharedValue(false);
  const y = useSharedValue(order.get().indexOf(id) * height);
  const from = useSharedValue(0);
  const place = useDerivedValue(() => order.get().indexOf(id));

  const pan = Gesture.Pan()
    .activateAfterLongPress(120)
    .onStart(() => {
      from.set(place.get() * height);
      y.set(place.get() * height);
      held.set(true);
      scheduleOnRN(tick);
    })
    .onUpdate((e) => {
      const next = Math.min((count - 1) * height, Math.max(0, from.get() + e.translationY));
      y.set(next);
      const to = Math.round(next / height);
      const at = place.get();
      if (to === at) return;
      const list = order.get().filter((x) => x !== id);
      list.splice(to, 0, id);
      order.set(list);
      scheduleOnRN(tick);
    })
    .onFinalize(() => {
      if (!held.get()) return;
      held.set(false);
      scheduleOnRN(onOrder, order.get());
    });

  const move = useAnimatedStyle(() => {
    const home = place.get() * height;
    return {
      zIndex: held.get() ? 2 : 1,
      transform: [{ translateY: held.get() ? y.get() : reduced ? withTiming(home, { duration: 1 }) : withSpring(home, { damping: 30, stiffness: 350 }) }, { scale: withTiming(held.get() ? 1.02 : 1, { duration: 120 }) }],
      shadowOpacity: withTiming(held.get() ? 0.18 : 0, { duration: 120 }),
    };
  });

  const step = (by: 1 | -1) => {
    const list = [...order.get()];
    const i = list.indexOf(id);
    if (i + by < 0 || i + by >= list.length) return;
    [list[i], list[i + by]] = [list[i + by]!, list[i]!];
    order.set(list);
    onOrder(list);
  };
  const handle = (
    <GestureDetector gesture={pan}>
      <View
        testID={`handle-${id}`}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`Move ${label}`}
        accessibilityHint="Swipe up or down to move it"
        accessibilityActions={[
          { name: 'increment', label: 'Move up' },
          { name: 'decrement', label: 'Move down' },
        ]}
        onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? -1 : 1)}
        style={{ width: 44, minHeight: 56, marginLeft: -12, alignItems: 'center', justifyContent: 'center', touchAction: 'none' } as object}
      >
        <Icon name="dots-six-vertical" color="iconSecondary" />
      </View>
    </GestureDetector>
  );
  return <Animated.View style={[{ position: 'absolute', left: 0, right: 0, height, paddingBottom: 8, shadowColor: '#000', shadowRadius: 12, shadowOffset: { width: 0, height: 4 } }, move]}>{children(handle)}</Animated.View>;
}
