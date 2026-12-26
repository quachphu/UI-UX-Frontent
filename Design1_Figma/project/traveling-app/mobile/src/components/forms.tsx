import * as Haptics from 'expo-haptics';
import { useRef, useState, type ComponentRef, type Ref } from 'react';
import { ScrollView, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { Icon, type IconName } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { fonts, noOutline, T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { IconButton } from './buttons';

export function Chip({ label, selected, icon, onPress, role = 'button' }: { label: string; selected?: boolean; icon?: IconName; onPress?: () => void; role?: 'button' | 'radio' | 'checkbox' }) {
  const { c } = useTheme();
  return (
    <Press
      hitSlop={4}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={role === 'button' ? { selected: !!selected } : { checked: !!selected }}
      style={{
        minHeight: 38,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: radius.full,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: selected ? c.surfaceInfoSubtle : c.surfacePrimary,
        borderColor: selected ? c.borderActionPrimary : c.borderSecondary,
      }}
    >
      {icon && <Icon name={icon} size={16} color={selected ? 'iconInfo' : 'iconDefault'} />}
      <T v="14B" color={selected ? 'textInfo' : 'textPrimary'}>
        {label}
      </T>
    </Press>
  );
}

type Option<V extends string> = { value: V; label: string };

/** One choice out of a few. */
export function ChipPicker<V extends string>({ options, value, onChange, wrap, label }: { options: readonly Option<V>[]; value: V; onChange: (v: V) => void; wrap?: boolean; label?: string }) {
  const chips = options.map((o) => <Chip key={o.value} role="radio" label={o.label} selected={o.value === value} onPress={() => onChange(o.value)} />);
  if (wrap)
    return (
      <Row wrap gap={8} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {chips}
      </Row>
    );
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ marginHorizontal: -16, flexGrow: 0, flexShrink: 0 }}
      contentContainerStyle={{ gap: 8, paddingHorizontal: 16, alignItems: 'center' }}
    >
      {chips}
    </ScrollView>
  );
}

/** Any number of choices. */
export function ChipSet({ options, values, onChange }: { options: readonly string[]; values: readonly string[]; onChange: (v: string[]) => void }) {
  return (
    <Row wrap gap={8}>
      {options.map((o) => {
        const on = values.includes(o);
        return <Chip key={o} role="checkbox" label={o} icon={on ? 'check' : undefined} selected={on} onPress={() => onChange(on ? values.filter((v) => v !== o) : [...values, o])} />;
      })}
    </Row>
  );
}

type InputProps = Omit<TextInputProps, 'ref'> & { ref?: Ref<ComponentRef<typeof TextInput>>; label: string; helper?: string; error?: string };

export function Input({ ref, label, helper, error, onFocus, onBlur, style, ...rest }: InputProps) {
  const { c } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <Col gap={4} style={style as object}>
      <T v="14B">{label}</T>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={error ?? helper}
        placeholderTextColor={c.textTertiary}
        selectionColor={c.actionPrimary}
        maxFontSizeMultiplier={2}
        {...rest}
        onFocus={(e) => {
          setFocus(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          onBlur?.(e);
        }}
        style={{
          minHeight: 48,
          paddingHorizontal: focus || error ? 11 : 12,
          paddingVertical: 10,
          borderRadius: radius.r8,
          borderWidth: focus || error ? 2 : 1,
          borderColor: error ? c.borderError : focus ? c.borderActionPrimary : c.borderTertiary,
          backgroundColor: c.surfacePrimary,
          color: c.textPrimary,
          fontFamily: fonts.R,
          fontSize: 16,
        }}
      />
      {(error ?? helper) && (
        <T v="12R" color={error ? 'textError' : 'textTertiary'} accessibilityLiveRegion={error ? 'polite' : 'none'}>
          {error ?? helper}
        </T>
      )}
    </Col>
  );
}

/** Search field. With onPress it is a button that opens the search screen. */
export function SearchBar({ value, onChange, placeholder, onPress, autoFocus, onSubmit }: { value?: string; onChange?: (v: string) => void; placeholder: string; onPress?: () => void; autoFocus?: boolean; onSubmit?: () => void }) {
  const { c } = useTheme();
  const box = { minHeight: 48, borderRadius: radius.full, borderWidth: 1, borderColor: c.borderTertiary, backgroundColor: c.surfacePrimary, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4 } as const;
  if (onPress)
    return (
      <Press onPress={onPress} accessibilityRole="search" accessibilityLabel={placeholder} scale={0.99} style={box}>
        <Icon name="magnifying-glass" size={20} color="iconSubtle" />
        <T color="textTertiary">{placeholder}</T>
      </Press>
    );
  return (
    <View style={box}>
      <Icon name="magnifying-glass" size={20} color="iconSubtle" />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.textTertiary}
        accessibilityLabel={placeholder}
        autoFocus={autoFocus}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        autoCorrect={false}
        style={{ flex: 1, minHeight: 44, color: c.textPrimary, fontFamily: fonts.R, fontSize: 16, ...noOutline }}
      />
      {!!value && <IconButton icon="x" size={20} label="Clear" onPress={() => onChange?.('')} />}
    </View>
  );
}

/** Six boxes for a code. One hidden field takes the typing, so paste and codes from messages work. */
export function CodeInput({ value, onChange, letters, error, label, autoFocus = true }: { value: string; onChange: (v: string) => void; letters?: boolean; error?: boolean; label: string; autoFocus?: boolean }) {
  const { c } = useTheme();
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focus, setFocus] = useState(false);
  return (
    <Press scale={1} accessible={false} onPress={() => ref.current?.focus()}>
      <Row justify="space-between" gap={4}>
        {Array.from({ length: 6 }, (_, i) => {
          const active = focus && !error && i === Math.min(value.length, 5);
          return (
            <View
              key={i}
              style={{
                flex: 1,
                maxWidth: 52,
                height: 56,
                borderRadius: radius.r8,
                borderWidth: active || error ? 2 : 1,
                borderColor: error ? c.borderError : active ? c.borderActionPrimary : c.borderTertiary,
                backgroundColor: c.surfacePrimary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <T v="24B" accessibilityRole="none" color={error ? 'textError' : 'textPrimary'} maxFontSizeMultiplier={1.2}>
                {value[i] ?? ''}
              </T>
            </View>
          );
        })}
      </Row>
      <TextInput
        ref={ref}
        testID="code-input"
        value={value}
        onChangeText={(t) => onChange((letters ? t.toUpperCase().replace(/[^A-Z0-9]/g, '') : t.replace(/\D/g, '')).slice(0, 6))}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        accessibilityLabel={label}
        autoFocus={autoFocus}
        keyboardType={letters ? 'default' : 'number-pad'}
        autoCapitalize="characters"
        autoCorrect={false}
        textContentType={letters ? undefined : 'oneTimeCode'}
        autoComplete={letters ? 'off' : 'one-time-code'}
        caretHidden
        style={{ position: 'absolute', width: '100%', height: '100%', opacity: 0.02, fontSize: 16 }}
      />
    </Press>
  );
}

export function Stepper({ value, onLess, onMore, lessLabel, moreLabel }: { value: string; onLess?: () => void; onMore?: () => void; lessLabel: string; moreLabel: string }) {
  const { c } = useTheme();
  const side = (icon: IconName, label: string, fn?: () => void) => (
    <Press
      accessibilityLabel={label}
      disabled={!fn}
      scale={0.92}
      onPress={() => {
        void Haptics.selectionAsync().catch(() => {});
        fn?.();
      }}
      pressedStyle={{ backgroundColor: c.actionSecondaryClick }}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.actionSecondary, alignItems: 'center', justifyContent: 'center', opacity: fn ? 1 : 0.4 }}
    >
      <Icon name={icon} size={20} />
    </Press>
  );
  return (
    <Row gap={8} style={{ alignSelf: 'center' }}>
      {side('minus', lessLabel, onLess)}
      <T v="20B" accessibilityRole="none" accessibilityLiveRegion="polite" center style={{ minWidth: 96 }}>
        {value}
      </T>
      {side('plus', moreLabel, onMore)}
    </Row>
  );
}

function Toggle({ on }: { on: boolean }) {
  const { c } = useTheme();
  const reduced = useReducedMotion();
  const move = reduced ? {} : ({ transitionDuration: 150, transitionTimingFunction: 'ease-out' } as const);
  return (
    <Animated.View style={{ width: 52, height: 32, borderRadius: 16, padding: 4, backgroundColor: on ? c.actionPrimary : c.surfaceTertiaryHover, transitionProperty: 'backgroundColor', ...move }}>
      <Animated.View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.iconOnAction, transform: [{ translateX: on ? 20 : 0 }], transitionProperty: 'transform', ...move }} />
    </Animated.View>
  );
}

export function SwitchRow({ title, detail, on, onChange, disabled }: { title: string; detail?: string; on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <Press
      scale={1}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={detail ? `${title}. ${detail}` : title}
      accessibilityState={{ checked: on, disabled: !!disabled }}
      onPress={() => onChange(!on)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 }}
    >
      <Col gap={2} flex={1}>
        <T v="16B">{title}</T>
        {detail && (
          <T v="14R" color="textTertiary">
            {detail}
          </T>
        )}
      </Col>
      <Toggle on={on} />
    </Press>
  );
}

export function Radio({ on }: { on: boolean }) {
  const { c } = useTheme();
  return <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: on ? 7 : 2, borderColor: on ? c.borderActionPrimary : c.borderTertiary, backgroundColor: c.surfacePrimary }} />;
}

export function Checkbox({ on }: { on: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.actionPrimary : c.surfacePrimary, borderWidth: on ? 0 : 2, borderColor: c.borderTertiary }}>
      {on && <Icon name="check" size={16} color="iconOnAction" />}
    </View>
  );
}

export function Choice({ title, detail, trailing, selected, onPress, disabled }: { title: string; detail?: string; trailing?: string; selected: boolean; onPress: () => void; disabled?: boolean }) {
  const { c } = useTheme();
  return (
    <Press
      scale={0.99}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={[title, trailing, detail].filter(Boolean).join(', ')}
      accessibilityState={{ checked: selected, disabled: !!disabled }}
      style={{
        flexDirection: 'row',
        gap: 12,
        padding: selected ? 15 : 16,
        paddingVertical: selected ? 11 : 12,
        borderRadius: radius.r12,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? c.borderActionPrimary : c.borderSecondary,
        backgroundColor: c.surfacePrimary,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Radio on={selected} />
      <Col gap={2} flex={1}>
        <T v="16B">{title}</T>
        {detail && (
          <T v="14R" color="textSecondary">
            {detail}
          </T>
        )}
      </Col>
      {trailing && <T v="16B">{trailing}</T>}
    </Press>
  );
}
