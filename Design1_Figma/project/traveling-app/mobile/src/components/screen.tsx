import type { ComponentRef, ReactNode, Ref } from 'react';
import { Platform, RefreshControl, ScrollView, View, type ViewStyle } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { goBack, openTab, type TabName } from '@/lib/nav';
import { IconButton } from './buttons';

const tabs: { name: TabName; label: string; icon: IconName; on: IconName }[] = [
  { name: 'home', label: 'Home', icon: 'house', on: 'house-fill' },
  { name: 'explore', label: 'Explore', icon: 'compass', on: 'compass-fill' },
  { name: 'plan', label: 'Plan', icon: 'path', on: 'path-fill' },
  { name: 'chat', label: 'Chat', icon: 'chat-circle', on: 'chat-circle-fill' },
  { name: 'profile', label: 'Profile', icon: 'user-circle', on: 'user-circle-fill' },
];

export function TabBar({ active }: { active: TabName }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Row accessibilityRole="tablist" align="flex-start" style={{ backgroundColor: c.surfacePrimary, borderTopWidth: 1, borderTopColor: c.borderPrimary, paddingHorizontal: 8, paddingTop: 4, paddingBottom: Math.max(insets.bottom, 4) }}>
      {tabs.map((t) => {
        const on = t.name === active;
        return (
          <Press
            key={t.name}
            testID={`tab-${t.name}`}
            accessibilityRole="tab"
            accessibilityLabel={t.label}
            accessibilityState={{ selected: on }}
            onPress={() => openTab(t.name)}
            style={{ flex: 1, minHeight: 48, alignItems: 'center', gap: 2, paddingTop: 4 }}
          >
            <Icon name={on ? t.on : t.icon} color={on ? 'iconInfo' : 'iconSecondary'} />
            <T v={on ? '12B' : '12M'} color={on ? 'textInfo' : 'textSecondary'} maxFontSizeMultiplier={1.3}>
              {t.label}
            </T>
          </Press>
        );
      })}
    </Row>
  );
}

type BarAction = { icon: IconName; label: string; onPress: () => void };

export function TopBar({ title, subtitle, close, onBack, fallback, action, noBack }: { title: string; subtitle?: string; close?: boolean; onBack?: () => void; fallback?: string; action?: BarAction; noBack?: boolean }) {
  return (
    <Row style={{ minHeight: 56, paddingHorizontal: 4 }}>
      {noBack ? <View style={{ width: 44 }} /> : <IconButton testID="back" icon={close ? 'x' : 'caret-left'} label={close ? 'Close' : 'Back'} onPress={onBack ?? (() => goBack(fallback))} />}
      <Col flex={1} align="center">
        <T v="16B" center accessibilityRole="header" numberOfLines={2}>
          {title}
        </T>
        {subtitle && (
          <T v="12R" color="textTertiary" center>
            {subtitle}
          </T>
        )}
      </Col>
      {action ? <IconButton icon={action.icon} label={action.label} onPress={action.onPress} /> : <View style={{ width: 44 }} />}
    </Row>
  );
}

type ScreenProps = {
  children?: ReactNode;
  top?: ReactNode;
  /** Buttons that stay at the bottom. */
  bottom?: ReactNode;
  tab?: TabName;
  gap?: number;
  /** Sheets go here, above everything else on the screen. */
  sheets?: ReactNode;
  /** Content goes edge to edge, up behind the clock. */
  bleed?: boolean;
  overlay?: ReactNode;
  fixed?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  onContentSizeChange?: () => void;
  testID?: string;
};

const wide: ViewStyle = { width: '100%', maxWidth: 600, alignSelf: 'center' };

/** Frame of every screen: top bar, content that scrolls, fixed buttons or tabs, sheets on top. */
export function Screen({ children, top, bottom, tab, gap = 16, sheets, bleed, overlay, fixed, onRefresh, refreshing, scrollRef, onContentSizeChange, testID }: ScreenProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const inner: ViewStyle = { ...wide, gap: bleed ? 0 : gap, paddingHorizontal: bleed ? 0 : 16, paddingTop: bleed ? 0 : top ? 8 : 16, paddingBottom: 24, flexGrow: 1 };
  return (
    <View testID={testID} style={{ flex: 1, backgroundColor: c.surfaceCanvas }}>
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS !== 'web'} style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingTop: bleed && !top ? 0 : insets.top }}>
          {top && <View style={wide}>{top}</View>}
          {fixed ? (
            <View style={[{ flex: 1 }, wide]}>{children}</View>
          ) : (
            <ScrollView
              ref={scrollRef}
              onContentSizeChange={onContentSizeChange}
              style={{ flex: 1 }}
              contentContainerStyle={inner}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
              refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.actionPrimary} /> : undefined}
            >
              {children}
            </ScrollView>
          )}
          {overlay}
        </View>
        {bottom && (
          <View style={{ backgroundColor: c.surfacePrimary }}>
            <Col gap={8} style={[wide, { paddingHorizontal: 16, paddingTop: 12, paddingBottom: Math.max(insets.bottom, 12) }]}>
              {bottom}
            </Col>
          </View>
        )}
        {tab && <TabBar active={tab} />}
      </KeyboardAvoidingView>
      {sheets}
    </View>
  );
}
