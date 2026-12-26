import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Button } from '@/components/buttons';
import { Checkbox, ChipPicker } from '@/components/forms';
import { Line } from '@/components/rows';
import { Sheet } from '@/components/Sheet';
import { Avatar } from '@/components/trip';
import { Icon } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { fonts, T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { radius } from '@/design/tokens';
import { formatYen, parseYen, splitByParts, splitEqually } from '@/domain/money';
import type { Id, Person, Share } from '@/domain/types';

export type Split = { how: 'equal' | 'amount' | 'parts'; people: Id[]; amounts: Record<Id, number>; parts: Record<Id, number> };
export const allEqual = (people: Person[]): Split => ({ how: 'equal', people: people.map((p) => p.id), amounts: {}, parts: Object.fromEntries(people.map((p) => [p.id, 1])) });

export function sharesOf(split: Split, amount: number, paidBy: Id): Share[] {
  if (split.how === 'equal') return splitEqually(amount, split.people, paidBy);
  if (split.how === 'parts') return splitByParts(amount, split.parts, paidBy);
  return Object.entries(split.amounts)
    .filter(([, n]) => n > 0)
    .map(([personId, n]) => ({ personId, amount: n }));
}

/** 9.3 */
export function SplitSheet({ open, onClose, people, me, amount, paidBy, value, onSave }: { open: boolean; onClose: () => void; people: Person[]; me: Id; amount: number; paidBy: Id; value: Split; onSave: (s: Split) => void }) {
  const { c } = useTheme();
  const [s, setS] = useState(value);
  const shares = sharesOf(s, amount, paidBy);
  const given = shares.reduce((sum, x) => sum + x.amount, 0);
  const left = amount - given;
  const good = shares.length > 0 && left === 0;
  const each = s.how === 'equal' && s.people.length ? Math.floor(amount / s.people.length) : 0;
  return (
    <Sheet open={open} onClose={onClose} title="Who shares this?" gap={12}>
      <ChipPicker
        label="How to split"
        wrap
        options={
          [
            { value: 'equal', label: 'Equally' },
            { value: 'amount', label: 'By amount' },
            { value: 'parts', label: 'By person' },
          ] as const
        }
        value={s.how}
        onChange={(how) => setS({ ...s, how })}
      />
      {s.how === 'parts' && (
        <T v="14R" color="textTertiary">
          Give someone 2 parts when they pay for two people.
        </T>
      )}
      <Col>
        {people.map((p) => {
          const name = p.id === me ? 'You' : p.name;
          const share = shares.find((x) => x.personId === p.id)?.amount ?? 0;
          const on = s.people.includes(p.id);
          const parts = s.parts[p.id] ?? 0;
          const text = (
            <>
              <Avatar person={p} />
              <Col flex={1}>
                <T v="16B">{name}</T>
                <T v="14R" color="textTertiary">
                  {share ? formatYen(share) : 'Not included'}
                </T>
              </Col>
            </>
          );
          const row = { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 } as const;
          if (s.how === 'equal')
            return (
              <Press
                key={p.id}
                scale={1}
                accessibilityRole="checkbox"
                accessibilityLabel={`${name}, ${share ? formatYen(share) : 'not included'}`}
                accessibilityState={{ checked: on }}
                style={row}
                onPress={() => setS({ ...s, people: on ? s.people.filter((x) => x !== p.id) : people.map((x) => x.id).filter((x) => x === p.id || s.people.includes(x)) })}
              >
                {text}
                <Checkbox on={on} />
              </Press>
            );
          return (
            <View key={p.id} style={row}>
              {text}
              {s.how === 'amount' ? (
                <TextInput
                  accessibilityLabel={`Amount for ${name}`}
                  value={s.amounts[p.id] ? formatYen(s.amounts[p.id]!) : ''}
                  onChangeText={(t) => setS({ ...s, amounts: { ...s.amounts, [p.id]: parseYen(t) } })}
                  placeholder="¥0"
                  placeholderTextColor={c.textTertiary}
                  keyboardType="number-pad"
                  style={{
                    width: 112,
                    minHeight: 44,
                    borderWidth: 1,
                    borderColor: c.borderTertiary,
                    borderRadius: radius.r8,
                    backgroundColor: c.surfacePrimary,
                    color: c.textPrimary,
                    fontFamily: fonts.B,
                    fontSize: 16,
                    textAlign: 'right',
                    paddingHorizontal: 12,
                  }}
                />
              ) : (
                <Row gap={4}>
                  <Press
                    accessibilityLabel={`One part less for ${name}`}
                    disabled={!parts}
                    onPress={() => setS({ ...s, parts: { ...s.parts, [p.id]: parts - 1 } })}
                    style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: parts ? 1 : 0.4 }}
                  >
                    <Icon name="minus" size={20} />
                  </Press>
                  <T v="16B" center style={{ minWidth: 20 }}>
                    {parts}
                  </T>
                  <Press
                    accessibilityLabel={`One part more for ${name}`}
                    disabled={parts > 8}
                    onPress={() => setS({ ...s, parts: { ...s.parts, [p.id]: parts + 1 } })}
                    style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Icon name="plus" size={20} />
                  </Press>
                </Row>
              )}
            </View>
          );
        })}
      </Col>
      {s.how === 'equal' ? <Line label="Each pays" value={formatYen(each)} big /> : <Line label={left === 0 ? 'All shared' : left > 0 ? 'Still to share' : 'Too much'} value={formatYen(Math.abs(left))} big />}
      <Button
        label={`Split between ${shares.length}`}
        disabled={!good}
        onPress={() => {
          onSave(s);
          onClose();
        }}
      />
    </Sheet>
  );
}
