import type { PropsWithChildren, ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { Icon, type IconName } from '@/design/Icon';
import { Card, Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius, type ColorName } from '@/design/tokens';
import { Avatar, type PersonLook } from './trip';

export function ListRow({
  icon,
  title,
  subtitle,
  trailing,
  onPress,
  caret = true,
  leading,
  tone,
}: {
  icon?: IconName;
  title: string;
  subtitle?: string;
  trailing?: string;
  onPress?: () => void;
  caret?: boolean;
  leading?: ReactNode;
  tone?: 'error';
}) {
  const { c } = useTheme();
  return (
    <Press
      scale={0.99}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={[title, trailing, subtitle].filter(Boolean).join(', ')}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: 64 }}
    >
      {leading ??
        (icon && (
          <View style={{ width: 40, height: 40, borderRadius: radius.r8, backgroundColor: c.surfaceInfoSubtle, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={icon} size={20} color={tone === 'error' ? 'iconError' : 'iconInfo'} />
          </View>
        ))}
      <Col flex={1}>
        <T v="16B" color={tone === 'error' ? 'textError' : 'textPrimary'}>
          {title}
        </T>
        {subtitle && (
          <T v="14R" color="textTertiary">
            {subtitle}
          </T>
        )}
      </Col>
      {trailing && <T v="14B">{trailing}</T>}
      {onPress && caret && <Icon name="caret-right" size={16} color="iconSubtle" />}
    </Press>
  );
}

export function PersonRow({ person, title, detail, right, onPress, size = 40 }: { person: PersonLook; title?: string; detail?: string; right?: ReactNode; onPress?: () => void; size?: 32 | 40 }) {
  const body = (
    <>
      <Avatar person={person} size={size} />
      <Col flex={1}>
        <T v="16B">{title ?? person.name}</T>
        {detail && (
          <T v="14R" color="textTertiary">
            {detail}
          </T>
        )}
      </Col>
      {typeof right === 'string' ? <T v="14B">{right}</T> : right}
    </>
  );
  const style = { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, minHeight: 56 } as const;
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Press scale={0.99} onPress={onPress} accessibilityLabel={[title ?? person.name, detail, typeof right === 'string' ? right : ''].filter(Boolean).join(', ')} style={style}>
      {body}
    </Press>
  );
}

/** Title with rows under it. */
export function Group({ title, big, children, right, gap = 0 }: PropsWithChildren<{ title?: string; big?: boolean; right?: ReactNode; gap?: number }>) {
  return (
    <Col gap={gap}>
      {title && (
        <Row justify="space-between" style={{ marginBottom: gap ? 0 : 4 }}>
          <T v={big ? '20B' : '16B'} accessibilityRole="header">
            {title}
          </T>
          {typeof right === 'string' ? (
            <T v="14M" color="textTertiary">
              {right}
            </T>
          ) : (
            right
          )}
        </Row>
      )}
      {children}
    </Col>
  );
}

/** Label on the left, value on the right. */
export function Line({ label, value, big, dot }: { label: string; value: string; big?: boolean; dot?: string }) {
  return (
    <Row gap={dot ? 8 : 16} align="flex-start" accessible accessibilityLabel={`${label}: ${value}`}>
      {dot && <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: dot, marginTop: 4 }} />}
      <T v="14R" color="textTertiary" style={dot ? { flex: 1 } : { flexShrink: 1 }}>
        {label}
      </T>
      <T v={big ? '18B' : '14B'} style={{ flex: dot ? undefined : 1, textAlign: 'right' }}>
        {value}
      </T>
    </Row>
  );
}

export function LineCard({ lines, children, title }: PropsWithChildren<{ lines: { label: string; value: string; big?: boolean }[]; title?: string }>) {
  return (
    <Card>
      {title && <T v="16B">{title}</T>}
      {lines.map((l) => (
        <Line key={l.label} {...l} />
      ))}
      {children}
    </Card>
  );
}

const bannerLook: Record<string, { bg: ColorName; icon: IconName; color: ColorName }> = {
  info: { bg: 'surfaceInfoSubtle', icon: 'question', color: 'iconInfo' },
  success: { bg: 'surfaceSuccessSubtle', icon: 'check-circle-fill', color: 'iconSuccess' },
  warning: { bg: 'surfaceWarningSubtle', icon: 'warning-circle', color: 'iconWarning' },
  error: { bg: 'surfaceErrorSubtle', icon: 'warning-circle', color: 'iconError' },
};

export function Banner({ kind, title, detail, icon }: { kind: 'info' | 'success' | 'warning' | 'error'; title: string; detail?: string; icon?: IconName }) {
  const { c } = useTheme();
  const look = bannerLook[kind]!;
  return (
    <Row accessible accessibilityRole="alert" accessibilityLiveRegion="polite" accessibilityLabel={`${title}. ${detail ?? ''}`} gap={12} p={12} align="flex-start" style={{ borderRadius: radius.r12, backgroundColor: c[look.bg] }}>
      <Icon name={icon ?? look.icon} color={look.color} />
      <Col gap={2} flex={1}>
        <T v="16B">{title}</T>
        {detail && (
          <T v="14R" color="textSecondary">
            {detail}
          </T>
        )}
      </Col>
    </Row>
  );
}

export function EmptyState({ icon, title, text, children }: PropsWithChildren<{ icon: IconName; title: string; text: string }>) {
  const { c } = useTheme();
  return (
    <Col gap={24} p={16} flex={1} justify="center" style={{ paddingVertical: 32 }}>
      <Col gap={12} align="center">
        <View style={{ width: 80, height: 80, borderRadius: radius.r24, borderWidth: 4, borderColor: c.borderSecondary, backgroundColor: c.surfacePrimary, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={32} color="iconInfo" />
        </View>
        <T v="20B" center>
          {title}
        </T>
        <T center color="textSecondary">
          {text}
        </T>
      </Col>
      {children}
    </Col>
  );
}

const pulse = {
  animationName: { '0%': { opacity: 1 }, '50%': { opacity: 0.45 }, '100%': { opacity: 1 } },
  animationDuration: '1400ms',
  animationIterationCount: 'infinite',
} as const;

/** Grey shape in the place of content that is still loading. */
export function Bone({ width, height, round = 4 }: { width: number | `${number}%`; height: number; round?: number }) {
  const { c } = useTheme();
  const reduced = useReducedMotion();
  return <Animated.View style={[{ width, height, borderRadius: round, backgroundColor: c.surfaceSecondaryHover }, !reduced && pulse]} />;
}

export function LoadingRow() {
  return (
    <Row gap={12} style={{ paddingVertical: 8 }} accessible={false}>
      <Bone width={40} height={40} round={8} />
      <Col gap={8} flex={1}>
        <Bone width="65%" height={16} />
        <Bone width="40%" height={12} />
      </Col>
    </Row>
  );
}

/** Three dots that run until the result is known. */
export function PayingDots() {
  const { c } = useTheme();
  const reduced = useReducedMotion();
  return (
    <Row gap={8} justify="center" accessibilityLabel="Working" accessibilityRole="progressbar">
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} style={[{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.actionPrimary }, !reduced && { ...pulse, animationDuration: '900ms', animationDelay: `${i * 150}ms` }]} />
      ))}
    </Row>
  );
}

/** Steps of starting a trip, drawn as a train line. */
export function Progress({ step, of = 4 }: { step: number; of?: number }) {
  const { c } = useTheme();
  return (
    <Row justify="space-between" accessible accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of ${of}`}>
      <View style={{ position: 'absolute', left: 12, right: 12, height: 4, backgroundColor: c.borderSecondary }} />
      <View style={{ position: 'absolute', left: 12, right: 12, height: 4 }}>
        <Animated.View style={{ height: 4, width: `${((step - 1) / (of - 1)) * 100}%`, backgroundColor: c.lineDay1 }} />
      </View>
      {Array.from({ length: of }, (_, i) => {
        const done = i + 1 < step;
        const now = i + 1 === step;
        return (
          <View
            key={i}
            style={{ width: 24, height: 24, borderRadius: 8, borderWidth: 3, borderColor: done || now ? c.lineDay1 : c.borderSecondary, backgroundColor: done ? c.lineDay1 : c.surfacePrimary, alignItems: 'center', justifyContent: 'center' }}
          >
            {done && <Icon name="check" size={14} color="iconOnAction" />}
          </View>
        );
      })}
    </Row>
  );
}
