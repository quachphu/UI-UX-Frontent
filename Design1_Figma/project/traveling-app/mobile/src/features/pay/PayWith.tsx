import { Platform } from 'react-native';
import { useState, type ReactNode } from 'react';

import { Button } from '@/components/buttons';
import { Choice } from '@/components/forms';
import { ListRow } from '@/components/rows';
import { Sheet } from '@/components/Sheet';
import { appleCard, cardEnded, cardEnds, cardName, gateway } from '@/data/payments';
import { useStore } from '@/data/store';
import { Card } from '@/design/layout';
import { T } from '@/design/Text';
import { Line } from '@/components/rows';
import type { PayCard } from '@/domain/types';
import { formatYen } from '@/domain/money';
import { go } from '@/lib/nav';

/** The card that pays: the usual one first, and the sheet to choose another (8.4). */
export function usePayCard(startOpen = false): { card: PayCard | undefined; row: ReactNode; sheet: ReactNode; choose: () => void } {
  const cards = useStore((s) => s.profile.cards);
  const [picked, setPicked] = useState<string>();
  const [open, setOpen] = useState(startOpen);
  const usual = cards.find((x) => !cardEnded(x, new Date())) ?? cards[0];
  const [mark, setMark] = useState<string>();
  const card = picked === appleCard.id ? appleCard : (cards.find((x) => x.id === picked) ?? usual);
  const marked = mark ?? card?.id;
  const choose = () => {
    setMark(undefined);
    setOpen(true);
  };
  const line = (x: PayCard) => (cardEnded(x, new Date()) ? `Ended ${cardEnds(x)}` : x.id === usual?.id ? 'Your usual card' : `Ends ${cardEnds(x)}`);
  return {
    card,
    choose,
    row: card ? <ListRow icon="credit-card" title={cardName(card)} subtitle="Change card" onPress={choose} /> : <ListRow icon="plus" title="Add a card" subtitle="Takes about a minute" onPress={() => go('/cards/new')} />,
    sheet: (
      <Sheet open={open} onClose={() => setOpen(false)} title="Pay with">
        {cards.map((x) => (
          <Choice key={x.id} title={cardName(x)} detail={line(x)} selected={marked === x.id} onPress={() => setMark(x.id)} />
        ))}
        {Platform.OS !== 'web' && <Choice title={appleCard.brand} detail={Platform.OS === 'ios' ? 'Confirm with your face' : 'Confirm with your phone'} selected={marked === appleCard.id} onPress={() => setMark(appleCard.id)} />}
        <Button
          label="Use this card"
          disabled={!marked}
          onPress={() => {
            setPicked(marked);
            setOpen(false);
          }}
        />
        <Button
          type="secondary"
          label="Add a card"
          icon="plus"
          onPress={() => {
            setPicked(undefined);
            setOpen(false);
            go('/cards/new');
          }}
        />
      </Sheet>
    ),
  };
}

/** 8.7, 8.14 and 9.17: nothing is charged before this. */
export function ConfirmSheet({ open, onClose, title, lines, total, note, onPay }: { open: boolean; onClose: () => void; title: string; lines: { label: string; value: string }[]; total: number; note: string; onPay: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <Card>
        {lines.map((l) => (
          <Line key={l.label} {...l} />
        ))}
        <Line label="Total" value={formatYen(total)} big />
      </Card>
      <T v="14R" color="textSecondary">
        {note}
      </T>
      {gateway.test && (
        <T v="14M" color="textInfo">
          Test payment. No real money moves.
        </T>
      )}
      <Button label={`Pay ${formatYen(total)}`} icon="lock" testID="pay-now" onPress={onPay} />
      <Button type="tertiary" label="Go back" onPress={onClose} />
    </Sheet>
  );
}
