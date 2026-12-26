import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput } from 'react-native';

import { Button, SmallButton } from '@/components/buttons';
import { FileImage } from '@/components/FileImage';
import { ChipPicker, Choice, Input } from '@/components/forms';
import { ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { saveExpense } from '@/data/actions';
import { useData, useTrip } from '@/data/selectors';
import { person } from '@/data/state';
import { useStore } from '@/data/store';
import { Col, Row } from '@/design/layout';
import { fonts, noOutline, T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { formatYen, parseYen, sharesMatch } from '@/domain/money';
import { can } from '@/domain/roles';
import type { Category } from '@/domain/types';
import { allEqual, sharesOf, SplitSheet, type Split } from '@/features/budget/SplitSheet';
import { NotFound } from '@/features/NotFound';
import { useFilePicker } from '@/features/picture';
import { goBack, swap } from '@/lib/nav';
import { plural } from '@/lib/words';

const kinds: { value: Category; label: string }[] = [
  { value: 'Food', label: 'Food' },
  { value: 'Trains', label: 'Trains' },
  { value: 'Stay', label: 'Stay' },
  { value: 'Tickets', label: 'Tickets' },
  { value: 'Other', label: 'Other' },
];

/** 9.2, with the sheet 9.3. With an id it changes an expense. */
export default function ExpenseForm() {
  const { c } = useTheme();
  const { trip: tripId, id } = useLocalSearchParams<{ trip: string; id?: string }>();
  const view = useTrip(tripId);
  const data = useData();
  const me = useStore((s) => s.me)!;
  const old = data.expenses.find((e) => e.id === id);
  const sharing = (view?.people ?? []).filter((p) => data.members.find((m) => m.tripId === tripId && m.personId === p.id)?.role !== 'guest');
  const [amount, setAmount] = useState(old?.amount ?? 0);
  const [title, setTitle] = useState(old?.title ?? '');
  const [kind, setKind] = useState<Category>(old?.category ?? 'Other');
  const [paidBy, setPaidBy] = useState(old?.paidBy ?? me);
  const [split, setSplit] = useState<Split>(() => ({ ...allEqual(sharing), ...(old && { how: old.split, people: old.shares.map((s) => s.personId), amounts: Object.fromEntries(old.shares.map((s) => [s.personId, s.amount])) }) }));
  const [receipt, setReceipt] = useState(old?.receipt);
  const [sheet, setSheet] = useState<'payer' | 'split'>();
  const picker = useFilePicker((f) => setReceipt(f.uri), { title: 'Photo of the receipt' });
  if (!view || !can(view.role, 'splitCosts')) return <NotFound />;
  const shares = sharesOf(split, amount, paidBy);
  const right = sharesMatch(amount, shares);
  const each = shares.length ? Math.floor(amount / shares.length) : 0;
  const payer = paidBy === me ? 'you' : person(data, paidBy).name;
  const save = () => {
    const saved = saveExpense({ id, tripId, title, category: kind, amount, paidBy, split: split.how === 'equal' ? 'equal' : 'amount', people: split.people, shares, receipt });
    if (id) {
      goBack(`/expenses/${id}`);
      toast('The expense is changed');
    } else swap(`/expenses/${saved}?new=1`);
  };
  return (
    <Screen
      testID="expense-form"
      top={<TopBar title={id ? 'Change the expense' : 'Add an expense'} close fallback={`/trips/${tripId}/budget`} />}
      bottom={<Button label={id ? 'Save changes' : 'Add expense'} disabled={!amount || !title.trim() || !right} onPress={save} />}
      sheets={
        <>
          <Sheet open={sheet === 'payer'} onClose={() => setSheet(undefined)} title="Who paid?" gap={12}>
            {view.people.map((p) => (
              <Choice
                key={p.id}
                title={p.id === me ? 'You' : p.name}
                selected={paidBy === p.id}
                onPress={() => {
                  setPaidBy(p.id);
                  setSheet(undefined);
                }}
              />
            ))}
          </Sheet>
          <SplitSheet key={`${amount}${split.how}`} open={sheet === 'split'} onClose={() => setSheet(undefined)} people={sharing} me={me} amount={amount} paidBy={paidBy} value={split} onSave={setSplit} />
          {picker.sheet}
        </>
      }
    >
      <Col align="center" style={{ paddingVertical: 16 }}>
        <TextInput
          testID="amount"
          accessibilityLabel="Amount in yen"
          value={amount ? formatYen(amount) : ''}
          onChangeText={(t) => setAmount(parseYen(t))}
          placeholder="¥0"
          placeholderTextColor={c.textTertiary}
          keyboardType="number-pad"
          autoFocus={!id}
          maxFontSizeMultiplier={1.3}
          style={{ width: '100%', textAlign: 'center', fontFamily: fonts.B, fontSize: 48, color: c.textPrimary, ...noOutline, paddingVertical: 4 }}
        />
        <T v="14R" color="textTertiary">
          {amount ? (split.how === 'equal' ? `${formatYen(each)} each` : right ? `Shared by ${shares.length}` : 'Share the new total again') : 'How much was it?'}
        </T>
      </Col>
      <Input label="What was it for?" value={title} onChangeText={setTitle} maxLength={60} placeholder="Umbrellas" testID="what" />
      <ChipPicker label="Type" options={kinds} value={kind} onChange={setKind} />
      <Col>
        <ListRow icon="user-circle" title={`Paid by ${payer}`} subtitle="Change who paid" onPress={() => setSheet('payer')} />
        <ListRow
          icon="users"
          title={`Split between ${plural(shares.length || split.people.length, 'person', 'people')}`}
          subtitle={split.how === 'equal' ? `Equally${amount ? `, ${formatYen(each)} each` : ''}` : split.how === 'amount' ? 'By amount' : 'By person'}
          onPress={() => setSheet('split')}
        />
      </Col>
      <Row gap={12}>
        {receipt && <FileImage uri={receipt} accessibilityLabel="Receipt" style={{ width: 56, height: 56, borderRadius: 8 }} />}
        <SmallButton label={receipt ? 'Change the photo' : 'Add a photo of the receipt'} icon="camera" onPress={picker.open} />
      </Row>
    </Screen>
  );
}
