import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { G, Path, Rect } from 'react-native-svg';

import { useMapColors } from '@/design/map';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { lineColor, useTheme } from '@/design/theme';
import type { Stop } from '@/domain/types';
import { StopMarker } from './trip';

const W = 390;
const AnimatedPath = Animated.createAnimatedComponent(Path);
const h = (ys: number[], to = W) => ys.map((y) => `M0 ${y}H${to}`).join('');
const v = (xs: number[], to: number) => xs.map((x) => `M${x} 0V${to}`).join('');

type Terrain = { height: number; river: string; green: string[]; roads: string; roadWidth: number; lanes: string; laneWidth: number };
const town: Terrain = {
  height: 560,
  river: 'M96 0C104 110 112 210 116 310C120 410 112 490 116 560H146C142 490 150 410 146 310C142 210 134 110 126 0Z',
  green: ['M340 0C328 80 362 160 350 260C338 350 362 440 344 560H390V0Z'],
  roads: h([116, 214, 318, 420]) + v([60, 190, 270], 560),
  roadWidth: 7,
  lanes: h([60, 166, 266, 370, 480]) + v([24, 230, 310], 560),
  laneWidth: 3,
};
/** Day 2 is drawn between the river and the hills of Higashiyama. */
const hills: Terrain = {
  height: 430,
  river: 'M96 0C104 90 112 160 116 240C120 320 112 380 116 430H146C142 380 150 320 146 240C142 160 134 90 126 0Z',
  green: ['M329.6 0C317.7 60 351.6 110 339.6 170C329.6 226 351.6 262 337.6 330C331.6 366 339.6 400 335.6 430H390V0Z', 'M236 60H288V118H236Z'],
  roads: h([116], 330) + h([214], 336) + h([318], 334) + v([36, 72, 178], 430) + 'M228 0C228 150 214 280 232 430',
  roadWidth: 8,
  lanes: h([60], 98) + h([166, 266, 372], 114) + 'M146 168H222M146 266H222M228 160L300 250L306 400M278 118V230M146 372H300',
  laneWidth: 4,
};

/** The lines from the design. A changed day gets its own line, along the streets. */
const drawn: Record<string, string> = {
  'kd1-1 kd1-2 kd1-3 kd1-yasaka kd1-kaiseki': 'M60 480V318H190V214H310V116',
  'kd2-kiyomizu kd2-sannenzaka kd2-soba kd2-kenninji kd2-pontocho': 'M302 374L296 330L270 292L222 262L206 214H178V116H60',
  'kd3-bamboo kd3-tenryuji kd3-togetsukyo kd3-tofu kd3-sagano': 'M60 116H180V214H230V318H180V440H310',
  'kd4-kissa kd4-museum kd4-tonkatsu kd4-umekojipark kd4-toji': 'M60 116H190V214H230V318H190V400H310',
  'kd5-nishiki kd5-2 kd5-3': 'M60 116H190V266H60V440',
};
const alongStreets = (stops: readonly Stop[]) => stops.map((s, i) => (i ? `V${s.at.y}H${s.at.x}` : `M${s.at.x} ${s.at.y}`)).join('');

type Props = {
  day: number;
  stops: Stop[];
  labels?: { text: string; x: number; y: number; soft?: boolean }[];
  /** Still pictures at the top of a page do not move. */
  still?: boolean;
  onStop?: (id: string) => void;
  /** Keeps this point in the middle. */
  focus?: { x: number; y: number };
  zoomIn?: number;
};

/** The drawn map of the design. Drag to move it, pinch or double tap to zoom. */
export function MapView({ day, stops, labels = [], still, onStop, focus, zoomIn = 1 }: Props) {
  const { c, dark } = useTheme();
  const m = useMapColors();
  const reduced = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const land = day === 2 && !focus && stops.length > 2 ? hills : town;
  const k = box.w / W;
  const key = stops.map((s) => s.id).join(' ');
  const line = useMemo(() => drawn[key] ?? alongStreets(stops), [key, stops]);

  const zoom = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const from = useSharedValue({ x: 0, y: 0, zoom: 1 });
  const full = land.height * k;
  const least = full ? Math.max(1, box.h / full) : 1;

  useEffect(() => {
    if (!box.w) return;
    const z = least * zoomIn;
    zoom.set(z);
    const cx = focus ? focus.x : W / 2;
    const cy = focus ? focus.y : stops.length ? (Math.min(...stops.map((s) => s.at.y)) + Math.max(...stops.map((s) => s.at.y))) / 2 : land.height / 2;
    x.set(Math.min(0, Math.max(box.w - W * k * z, box.w / 2 - cx * k * z)));
    y.set(Math.min(0, Math.max(box.h - full * z, box.h / 2 - cy * k * z)));
    // Only when the day or the size changes, not after each small edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box, day, focus?.x, focus?.y, least]);

  const clampX = (value: number, z: number) => {
    'worklet';
    return Math.min(0, Math.max(box.w - W * k * z, value));
  };
  const clampY = (value: number, z: number) => {
    'worklet';
    return Math.min(0, Math.max(box.h - full * z, value));
  };
  const zoomAt = (px: number, py: number, start: { x: number; y: number; zoom: number }, to: number) => {
    'worklet';
    const z = Math.min(3, Math.max(least, to));
    return { z, x: clampX(px - ((px - start.x) / start.zoom) * z, z), y: clampY(py - ((py - start.y) / start.zoom) * z, z) };
  };
  const remember = () => {
    'worklet';
    from.set({ x: x.get(), y: y.get(), zoom: zoom.get() });
  };
  const pan = Gesture.Pan()
    .averageTouches(true)
    .onStart(remember)
    .onUpdate((e) => {
      x.set(clampX(from.get().x + e.translationX, zoom.get()));
      y.set(clampY(from.get().y + e.translationY, zoom.get()));
    });
  const pinch = Gesture.Pinch()
    .onStart(remember)
    .onUpdate((e) => {
      const n = zoomAt(e.focalX, e.focalY, from.get(), from.get().zoom * e.scale);
      zoom.set(n.z);
      x.set(n.x);
      y.set(n.y);
    });
  const twice = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((e) => {
      const start = { x: x.get(), y: y.get(), zoom: zoom.get() };
      const n = zoomAt(e.x, e.y, start, start.zoom > least * 1.6 ? least : start.zoom * 2);
      const calm = { damping: 30, stiffness: 260, overshootClamping: true };
      zoom.set(withSpring(n.z, calm));
      x.set(withSpring(n.x, calm));
      y.set(withSpring(n.y, calm));
    });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: zoom.get() }] }));

  // The line draws itself once, from the first stop to the last.
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.set(reduced ? 1 : 0);
    if (!reduced) shown.set(withDelay(200, withTiming(1, { duration: 700, easing: Easing.bezier(0.23, 1, 0.32, 1) })));
  }, [line, reduced, shown]);
  const LONG = 1600;
  const draw = useAnimatedProps(() => ({ strokeDashoffset: LONG * (1 - shown.get()) }));

  const map = (
    <View
      style={{ flex: 1, overflow: 'hidden', backgroundColor: m.land }}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setBox((b) => (b.w === width && b.h === height ? b : { w: width, h: height }));
      }}
      accessibilityLabel={`Map of day ${day} with ${stops.length} ${stops.length === 1 ? 'stop' : 'stops'}`}
    >
      {box.w > 0 && (
        <Animated.View style={[{ width: box.w, height: full, transformOrigin: '0 0' }, move]}>
          <Svg width={box.w} height={full} viewBox={`0 0 ${W} ${land.height}`}>
            <Rect width={W} height={land.height} fill={m.land} />
            {land.green.map((d) => (
              <Path key={d} d={d} fill={m.park} />
            ))}
            <Path d={land.river} fill={m.water} />
            <Path d={land.lanes} stroke={m.road} strokeWidth={land.laneWidth} fill="none" opacity={dark ? 0.7 : 1} />
            <Path d={land.roads} stroke={m.road} strokeWidth={land.roadWidth} fill="none" />
            {stops.length > 1 && (
              <G>
                <AnimatedPath d={line} stroke={lineColor(c, day)} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={[LONG, LONG]} animatedProps={draw} />
              </G>
            )}
          </Svg>
          {labels.map((l) => (
            <View key={l.text} style={{ position: 'absolute', left: l.x * k, top: l.y * k }}>
              <T v={l.soft ? '12R' : '12B'} color="textSecondary" maxFontSizeMultiplier={1.2}>
                {l.text}
              </T>
            </View>
          ))}
          {stops.map((s) => (
            <Press key={s.id} disabled={!onStop} onPress={() => onStop?.(s.id)} accessibilityLabel={`Stop ${s.position}, ${s.title}`} style={{ position: 'absolute', left: s.at.x * k - 22, top: s.at.y * k - 22 }}>
              <StopMarker day={day} stop={s.position} />
            </Press>
          ))}
        </Animated.View>
      )}
    </View>
  );
  return still ? map : <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, twice)}>{map}</GestureDetector>;
}
