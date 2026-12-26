import { useState } from 'react';
import { View } from 'react-native';

import { Card, Col, Row } from '@/design/layout';
import { Press } from '@/design/Press';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { dayOfMonth, formatDate, monthGrid, months } from '@/domain/dates';
import type { ISODate } from '@/domain/types';
import { IconButton } from './buttons';

const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Pick a first and a last day: 3.2. */
export function Calendar({ start, end, first, onChange }: { start: ISODate; end: ISODate; first: ISODate; onChange: (start: ISODate, end: ISODate) => void }) {
  const { c } = useTheme();
  const [month, setMonth] = useState(() => (start || first).slice(0, 7));
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5)) - 1;
  const move = (by: number) => setMonth(new Date(Date.UTC(year, m + by, 1)).toISOString().slice(0, 7));
  const pick = (d: ISODate) => {
    if (!start || start !== end || d < start) onChange(d, d);
    else onChange(start, d);
  };
  return (
    <Card p={8}>
      <Row justify="space-between">
        {month > first.slice(0, 7) ? <IconButton icon="caret-left" label="Earlier month" onPress={() => move(-1)} /> : <View style={{ width: 44 }} />}
        <T v="18B" accessibilityLiveRegion="polite">
          {months[m]} {year}
        </T>
        <IconButton icon="caret-right" label="Later month" testID="later-month" onPress={() => move(1)} />
      </Row>
      <Row>
        {week.map((d) => (
          <T key={d} v="12M" color="textTertiary" center style={{ flex: 1 }}>
            {d}
          </T>
        ))}
      </Row>
      <Col gap={4}>
        {monthGrid(year, m).map((days, i) => (
          <Row key={i}>
            {days.map((d, n) => {
              if (!d) return <View key={n} style={{ flex: 1, height: 44 }} />;
              const edge = d === start || d === end;
              const within = !!start && d > start && d < end;
              const past = d < first;
              return (
                <Press
                  key={d}
                  testID={`day-${d}`}
                  disabled={past}
                  onPress={() => pick(d)}
                  accessibilityLabel={formatDate(d)}
                  accessibilityState={{ selected: edge || within, disabled: past }}
                  style={{ flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: within ? 0 : 8, backgroundColor: edge ? c.actionPrimary : within ? c.surfaceInfoSubtle : 'transparent' }}
                >
                  <T v={edge ? '14B' : '14M'} color={edge ? 'textOnAction' : past ? 'textSecondaryDisabled' : 'textPrimary'} maxFontSizeMultiplier={1.4}>
                    {dayOfMonth(d)}
                  </T>
                </Press>
              );
            })}
          </Row>
        ))}
      </Col>
    </Card>
  );
}
