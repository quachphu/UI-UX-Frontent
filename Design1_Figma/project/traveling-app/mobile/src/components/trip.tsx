import * as Haptics from 'expo-haptics';
import { Image, type ImageSource } from 'expo-image';
import { useEffect } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon, type IconName } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { duration, EASE_OUT } from '@/design/motion';
import { Press } from '@/design/Press';
import { T, type TextVariant } from '@/design/Text';
import { bandColor, lineColor, memberColor, onBandColor, useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';

export type PersonLook = { id: string; name: string; slot: number };

const avatarText: Record<number, TextVariant> = { 24: '12B', 32: '12B', 40: '16B', 56: '20B' };

export function Avatar({ person, size = 40 }: { person: PersonLook; size?: 24 | 32 | 40 | 56 }) {
  const { c } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={person.name}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: memberColor(c, person.slot), borderWidth: size < 56 ? 2 : 0, borderColor: c.surfacePrimary, alignItems: 'center', justifyContent: 'center' }}
    >
      <T v={avatarText[size]} accessibilityRole="none" maxFontSizeMultiplier={1.1}>
        {person.name.slice(0, 1).toUpperCase()}
      </T>
    </View>
  );
}

export function AvatarStack({ people, size = 32 }: { people: PersonLook[]; size?: 24 | 32 }) {
  return (
    <Row accessible accessibilityLabel={people.map((p) => p.name).join(', ')}>
      {people.slice(0, 6).map((p, i) => (
        <View key={p.id} style={{ marginLeft: i ? -8 : 0 }}>
          <Avatar person={p} size={size} />
        </View>
      ))}
    </Row>
  );
}

/** The square sign of a stop: the day line on top, the stop number below. */
export function StationMarker({ top, bottom, day, label }: { top: string; bottom: string; day: number; label?: string }) {
  const { c } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={label ?? `${top} ${bottom}`}
      style={{ width: 44, height: 44, borderRadius: radius.r12, borderWidth: 3, borderColor: lineColor(c, day), backgroundColor: c.surfacePrimary, alignItems: 'center', justifyContent: 'center' }}
    >
      <T v="12B" maxFontSizeMultiplier={1} style={{ lineHeight: 15 }}>
        {top}
      </T>
      <T v="14B" maxFontSizeMultiplier={1} style={{ lineHeight: 18 }}>
        {bottom}
      </T>
    </View>
  );
}

export const StopMarker = ({ day, stop }: { day: number; stop: number }) => <StationMarker day={day} top={`D${day}`} bottom={String(stop).padStart(2, '0')} label={`Day ${day}, stop ${stop}`} />;

type SignSide = { label: string; onPress?: () => void };

/** The big station sign, like the ones on a Japanese platform. */
export function StationSign({ ja, name, date, day, previous, current, next, onPress }: { ja: string; name: string; date: string; day: number; previous?: SignSide; current?: string; next?: SignSide; onPress?: () => void }) {
  const { c } = useTheme();
  const on = onBandColor(c, day);
  const side = (s: SignSide | undefined, icon: IconName, end?: boolean) => (
    <View style={{ flex: 1, alignItems: end ? 'flex-end' : 'flex-start' }}>
      {s && (
        <Press disabled={!s.onPress} onPress={s.onPress} accessibilityLabel={s.label} hitSlop={4} style={{ minHeight: 44, flexDirection: end ? 'row' : 'row-reverse', alignItems: 'center', gap: 4 }}>
          <T v="14B" tint={on}>
            {s.label}
          </T>
          {s.onPress && <Icon name={icon} size={16} tint={on} />}
        </Press>
      )}
    </View>
  );
  return (
    <View style={{ borderRadius: radius.r8, borderWidth: 1, borderColor: c.borderSecondary, backgroundColor: c.surfacePrimary, overflow: 'hidden' }}>
      <Press
        scale={0.99}
        disabled={!onPress}
        onPress={onPress}
        accessibilityRole={onPress ? 'button' : 'text'}
        accessibilityLabel={`${onPress ? 'Open ' : ''}${name}, ${date}`}
        style={{ alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 }}
      >
        <T color="textSecondary" v="16B">
          {ja}
        </T>
        <T v="24B" center>
          {name}
        </T>
        <T v="14R" color="textTertiary" center>
          {date}
        </T>
      </Press>
      <Row style={{ minHeight: 44, paddingHorizontal: 12, backgroundColor: bandColor(c, day) }}>
        {previous && side(previous, 'caret-left')}
        {current && (
          <T v="14B" tint={on} center={!!previous}>
            {current}
          </T>
        )}
        {(next || previous) && side(next, 'caret-right', true)}
      </Row>
    </View>
  );
}

export type NoteTone = 'accent' | 'success' | 'plain';
const noteColor = { accent: 'textAccent', success: 'textSuccess', plain: 'textSecondary' } as const;
const noteIcon = { accent: 'iconAccent', success: 'iconSuccess', plain: 'iconSubtle' } as const;

export function RouteStop({
  day,
  stop,
  name,
  time,
  detail,
  note,
  last,
  onPress,
}: {
  day: number;
  stop: number;
  name: string;
  time: string;
  detail?: string;
  note?: { icon?: IconName; text: string; tone: NoteTone };
  last?: boolean;
  onPress?: () => void;
}) {
  const { c } = useTheme();
  return (
    <Press scale={0.99} onPress={onPress} disabled={!onPress} accessibilityLabel={`Day ${day}, stop ${stop}. ${name}, ${time}. ${detail ?? ''} ${note?.text ?? ''}`} style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 44, alignItems: 'center' }}>
        <StopMarker day={day} stop={stop} />
        {!last && <View style={{ flex: 1, width: 4, minHeight: 20, backgroundColor: lineColor(c, day) }} />}
      </View>
      <Col gap={2} flex={1} style={{ paddingTop: 2, paddingBottom: 16 }}>
        <Row gap={8} align="flex-start">
          <T v="16B" style={{ flex: 1 }}>
            {name}
          </T>
          <T v="14B" color="textSecondary" style={{ lineHeight: 24 }}>
            {time}
          </T>
        </Row>
        {detail && (
          <T v="14R" color="textTertiary">
            {detail}
          </T>
        )}
        {note && (
          <Row gap={4} align="flex-start">
            {note.icon && (
              <View style={{ paddingTop: 2 }}>
                <Icon name={note.icon} size={16} color={noteIcon[note.tone]} />
              </View>
            )}
            <T v="14M" color={noteColor[note.tone]} style={{ flex: 1 }}>
              {note.text}
            </T>
          </Row>
        )}
      </Col>
    </Press>
  );
}

const legIcon: Record<string, IconName> = { walk: 'person-simple-walk', bus: 'bus', train: 'train', taxi: 'taxi' };

export function RouteLeg({ day, mode, minutes }: { day: number; mode: string; minutes: number }) {
  const { c } = useTheme();
  const word = mode[0]!.toUpperCase() + mode.slice(1);
  return (
    <Row gap={12} align="stretch" style={{ minHeight: 40 }} accessible accessibilityLabel={`${word} ${minutes} minutes`}>
      <View style={{ width: 44, alignItems: 'center' }}>
        <View style={{ flex: 1, width: 4, backgroundColor: lineColor(c, day) }} />
      </View>
      <Row gap={8}>
        <Icon name={legIcon[mode] ?? 'path'} size={16} color="iconSubtle" />
        <T v="14R" color="textTertiary">
          {word} {minutes} min
        </T>
      </Row>
    </Row>
  );
}

export type Ink = 'shu' | 'ai' | 'matsuba';
const inkLine = { shu: 'surfaceAccent', ai: 'lineDay1', matsuba: 'lineDay3' } as const;
const inkText = { shu: 'textAccent', ai: 'textInfo', matsuba: 'textSuccess' } as const;

/** A round ink stamp, as collected at stations and temples in Japan. */
export function Stamp({ place, kanji, date, ink = 'shu', size = 96, label }: { place: string; kanji: string; date: string; ink?: Ink; size?: number; label?: string }) {
  const { c } = useTheme();
  const k = size / 96;
  const line = c[inkLine[ink]];
  const small = { fontSize: 12 * k, lineHeight: 16 * k };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label ?? `Stamp: ${place}, ${date}`}
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 3 * k, borderColor: line, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}
    >
      <View style={{ position: 'absolute', width: 84 * k, height: 84 * k, borderRadius: 42 * k, borderWidth: Math.max(1, k), borderColor: line }} />
      <T v="12B" color={inkText[ink]} maxFontSizeMultiplier={1} numberOfLines={1} style={small}>
        {place}
      </T>
      <T v="24B" color={inkText[ink]} maxFontSizeMultiplier={1} numberOfLines={1} style={{ fontSize: (kanji.length > 2 ? 18 : 24) * k, lineHeight: 32 * k }}>
        {kanji}
      </T>
      <T v="12B" color={inkText[ink]} maxFontSizeMultiplier={1} numberOfLines={1} style={small}>
        {date}
      </T>
    </View>
  );
}

const thud = () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

/** The stamp waits, lifts, and presses onto the page once. With less motion it is simply there. */
export function StampLanding({ size = 192, style, ...stamp }: Parameters<typeof Stamp>[0] & { style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(reduced ? 1 : 1.12);
  const shown = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) {
      thud();
      return;
    }
    shown.set(withDelay(duration.stampWait, withTiming(1, { duration: duration.stampLift, easing: EASE_OUT })));
    scale.set(
      withDelay(
        duration.stampWait,
        withSequence(
          withTiming(1.22, { duration: duration.stampLift, easing: EASE_OUT }),
          withTiming(1, { duration: duration.stampLand, easing: EASE_OUT }, (done) => {
            if (done) scheduleOnRN(thud);
          }),
        ),
      ),
    );
  }, [reduced, scale, shown]);
  const move = useAnimatedStyle(() => ({ opacity: shown.get(), transform: [{ scale: scale.get() }] }));
  return (
    <Animated.View style={[{ width: size, height: size }, style, move]}>
      <Stamp size={size} {...stamp} />
    </Animated.View>
  );
}

/** Paper ticket with a tear line. */
export function TicketCard({
  name,
  ja,
  when,
  price,
  count,
  unit,
  stamp,
  onPress,
}: {
  name: string;
  ja?: string;
  when: string;
  price: string;
  count?: string;
  unit?: string;
  stamp?: { place: string; kanji: string; date: string; land?: boolean };
  onPress?: () => void;
}) {
  const { c } = useTheme();
  const notch: ViewStyle = { position: 'absolute', right: 80, width: 16, height: 16, borderRadius: 8, backgroundColor: c.surfaceCanvas, borderWidth: 1, borderColor: c.borderSecondary };
  return (
    <Press
      scale={0.99}
      disabled={!onPress}
      onPress={onPress}
      accessibilityLabel={`Ticket. ${name}, ${when}, ${price}${count ? `, ${count} ${unit}` : ''}${stamp ? ', paid' : ''}`}
      style={{ flexDirection: 'row', minHeight: 116, borderRadius: radius.r6, borderWidth: 1, borderColor: c.borderSecondary, backgroundColor: c.surfaceAccentSubtle, overflow: 'hidden' }}
    >
      <Col flex={1} p={15} justify="space-between" gap={8}>
        <Col>
          <T v="16B">{name}</T>
          {ja && (
            <T v="14R" color="textSecondary">
              {ja}
            </T>
          )}
        </Col>
        <Row justify="space-between" gap={8}>
          <T v="14M" color="textSecondary" style={{ flex: 1 }}>
            {when}
          </T>
          <T v="18B">{price}</T>
        </Row>
      </Col>
      <View style={{ width: 0, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: c.borderTertiary, marginVertical: 8 }} />
      <Col align="center" justify="center" style={{ width: 88 }}>
        {stamp ? (
          stamp.land ? (
            <StampLanding size={84} place={stamp.place} kanji={stamp.kanji} date={stamp.date} label="Paid" />
          ) : (
            <Stamp size={84} place={stamp.place} kanji={stamp.kanji} date={stamp.date} label="Paid" />
          )
        ) : (
          count && (
            <>
              <T v="30B" accessibilityRole="none">
                {count}
              </T>
              <T v="12M" color="textSecondary">
                {unit}
              </T>
            </>
          )
        )}
      </Col>
      <View style={[notch, { top: -9 }]} />
      <View style={[notch, { bottom: -9 }]} />
    </Press>
  );
}

export function DestinationCard({ image, name, detail, onPress }: { image: ImageSource | number; name: string; detail: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={`${name}. ${detail}`} scale={0.98} style={{ width: 240, gap: 8 }}>
      <Image source={image} style={{ width: 240, height: 160, borderRadius: radius.r12 }} contentFit="cover" />
      <Col>
        <T v="16B">{name}</T>
        <T v="14R" color="textTertiary">
          {detail}
        </T>
      </Col>
    </Press>
  );
}

/** Photo with round corners. */
export function Photo({ source, height, square, flat }: { source: ImageSource | number; height?: number; square?: number; flat?: boolean }) {
  return <Image source={source} accessibilityIgnoresInvertColors style={{ width: square ?? '100%', height: square ?? height, borderRadius: flat ? 0 : radius.r12 }} contentFit="cover" transition={150} />;
}
