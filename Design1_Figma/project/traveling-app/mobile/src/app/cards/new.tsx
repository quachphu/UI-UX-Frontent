import { useState } from 'react';

import { Button } from '@/components/buttons';
import { Input } from '@/components/forms';
import { Banner } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { addCard } from '@/data/actions';
import { gateway } from '@/data/payments';
import { Icon } from '@/design/Icon';
import { Row } from '@/design/layout';
import { T } from '@/design/Text';
import { cardBrand, formatEnds, groupDigits, validCard, validEnds } from '@/domain/cards';
import { goBack } from '@/lib/nav';

/** 8.5. Only the brand, the last four digits and the end date are kept. */
export default function NewCard() {
  const [number, setNumber] = useState('');
  const [ends, setEnds] = useState('');
  const [code, setCode] = useState('');
  const [tried, setTried] = useState(false);
  const badNumber = !validCard(number);
  const badEnds = !validEnds(ends, new Date());
  const badCode = code.length < 3;
  const save = () => {
    setTried(true);
    if (badNumber || badEnds || badCode) return;
    const digits = number.replace(/\D/g, '');
    addCard({ brand: cardBrand(digits), last4: digits.slice(-4), ends });
    goBack('/profile/cards');
    toast('Your card is saved');
  };
  return (
    <Screen top={<TopBar title="Add a card" close fallback="/profile/cards" />} bottom={<Button label="Save card" onPress={save} />}>
      {gateway.test && <Banner kind="info" title="This is a test" detail="Do not type a real card. Use 4242 4242 4242 4242, any later date and any code." />}
      <Input
        label="Card number"
        value={number}
        onChangeText={(t) => setNumber(groupDigits(t))}
        keyboardType="number-pad"
        autoComplete="cc-number"
        textContentType="creditCardNumber"
        placeholder="1234 5678 9012 3456"
        error={tried && badNumber ? 'Check the number. One digit looks wrong' : undefined}
      />
      <Row gap={12} align="flex-start">
        <Input style={{ flex: 1 }} label="Ends" value={ends} onChangeText={(t) => setEnds(formatEnds(t))} keyboardType="number-pad" autoComplete="cc-exp" placeholder="08 / 29" error={tried && badEnds ? 'Use a later month' : undefined} />
        <Input
          style={{ flex: 1 }}
          label="Code"
          value={code}
          onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 4))}
          keyboardType="number-pad"
          autoComplete="cc-csc"
          secureTextEntry
          placeholder="123"
          helper="3 digits on the back"
          error={tried && badCode ? 'Type the 3 digits' : undefined}
        />
      </Row>
      <Row gap={8} align="flex-start">
        <Icon name="shield-check" size={20} color="iconSuccess" />
        <T v="14R" color="textSecondary" style={{ flex: 1 }}>
          Your bank may ask you to confirm. We never see the full number.
        </T>
      </Row>
    </Screen>
  );
}
