import { View } from 'react-native';
import type { ReactNode } from 'react';

import { Avatar } from '@/components/trip';
import { Icon, type IconName } from '@/design/Icon';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import type { ColorName } from '@/design/tokens';
import { byCategory, formatYen, type Transfer } from '@/domain/money';
import type { Category, Expense, Id, Person } from '@/domain/types';
import { person, type Data } from '@/data/state';
import { Line } from '@/components/rows';

export const categoryIcon: Record<Category, IconName> = { Stay: 'bed', Trains: 'train', Food: 'fork-knife', Tickets: 'ticket', Other: 'receipt' };
const categoryColor: Record<Category, ColorName> = { Stay: 'lineDay1', Trains: 'lineDay3', Food: 'lineDay4', Tickets: 'lineDay5', Other: 'textTertiary' };

/** What was spent, by type, next to what is left. The list under the bar gives the same numbers in words. */
export function SpentBar({ expenses, budget, left }: { expenses: Expense[]; budget: number; left: number }) {
  const { c } = useTheme();
  const parts = byCategory(expenses);
  const spent = parts.reduce((s, p) => s + p.amount, 0);
  const over = budget ? Math.max(0, spent - budget) : 0;
  const all = Math.max(budget, spent, 1);
  return (
    <Col gap={12}>
      <Row accessible={false} importantForAccessibility="no-hide-descendants" style={{ height: 16, borderRadius: 8, overflow: 'hidden', backgroundColor: c.surfaceSecondaryHover }}>
        {parts.map((p) => (
          <View key={p.label} style={{ height: 16, width: `${((p.amount * (over ? budget / spent : 1)) / all) * 100}%`, backgroundColor: c[categoryColor[p.label]] }} />
        ))}
        {over > 0 && <View style={{ height: 16, width: `${(over / all) * 100}%`, backgroundColor: c.surfaceError }} />}
      </Row>
      {parts.map((p) => (
        <Line key={p.label} label={p.label} value={formatYen(p.amount)} dot={c[categoryColor[p.label]]} />
      ))}
      {over > 0 ? <Line label="Over the budget" value={formatYen(over)} dot={c.surfaceError} /> : budget > 0 && <Line label="Left for the group" value={formatYen(left)} dot={c.surfaceSecondaryHover} />}
    </Col>
  );
}

export const who = (data: Data, id: Id, me: Id): Person => (id === me ? { ...person(data, id), name: 'You' } : person(data, id));
export const paysText = (data: Data, t: Transfer, me: Id) => (t.from === me ? `You pay ${person(data, t.to).name}` : `${person(data, t.from).name} pays ${t.to === me ? 'you' : person(data, t.to).name}`);

/** One payment that would make two people even. */
export function TransferRow({ data, transfer: t, me, detail, right }: { data: Data; transfer: Transfer; me: Id; detail?: string; right?: ReactNode }) {
  return (
    <Row gap={12} style={{ minHeight: 56 }}>
      <Row gap={4} accessible={false}>
        <Avatar person={person(data, t.from)} size={32} />
        <Icon name="caret-right" size={16} color="iconSubtle" />
        <Avatar person={person(data, t.to)} size={32} />
      </Row>
      <Col flex={1}>
        <T v="14B">{paysText(data, t, me)}</T>
        <T v="14R" color="textTertiary">
          {detail ?? formatYen(t.amount)}
        </T>
      </Col>
      {right}
    </Row>
  );
}
