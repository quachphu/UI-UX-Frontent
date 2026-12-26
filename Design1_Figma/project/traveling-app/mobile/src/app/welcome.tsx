import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/buttons';
import { Screen } from '@/components/screen';
import { toast } from '@/components/Toast';
import { Photo } from '@/components/trip';
import { openSample, startAccount } from '@/data/actions';
import { cloudReady, providers, signInWith, type Provider } from '@/data/cloud/auth';
import { arrive } from '@/data/cloud/sync';
import { photos } from '@/data/photos';
import { read } from '@/data/store';
import { Col, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { go, swap } from '@/lib/nav';

/** 1.1 */
export default function Welcome() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState<Provider>();
  const sample = () => {
    openSample();
    swap('/');
  };
  const withAccount = async (provider: 'apple' | 'google') => {
    if (!cloudReady) return sample();
    setBusy(provider);
    const r = await signInWith(provider);
    if (!r.ok) {
      setBusy(undefined);
      if (r.message) toast(r.message, { problem: true });
      return;
    }
    startAccount(r.email ?? '', 'cloud', r.id!);
    await arrive();
    swap(read().onboarded ? '/' : '/sign-up/name');
  };
  return (
    <Screen
      bleed
      testID="welcome"
      bottom={
        <>
          <Button label="Continue with email" icon="envelope-simple" onPress={() => go('/sign-up/email')} />
          {(!cloudReady || providers.includes('apple')) && <Button type="secondary" label="Continue with Apple" icon="apple-logo" busy={busy === 'apple'} onPress={() => void withAccount('apple')} />}
          {(!cloudReady || providers.includes('google')) && <Button type="secondary" label="Continue with Google" icon="google-logo" busy={busy === 'google'} onPress={() => void withAccount('google')} />}
          {cloudReady && <Button type="secondary" label="Try a sample trip" icon="compass" onPress={sample} />}
          <Button type="tertiary" label="I have a trip code" onPress={() => go('/join/code')} />
        </>
      }
    >
      <Photo source={photos.kyoto} height={260 + insets.top} flat />
      <Col gap={8} p={16}>
        <Row gap={12}>
          <View style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 3, borderColor: c.lineDay1, backgroundColor: c.surfacePrimary, alignItems: 'center', justifyContent: 'center' }}>
            <T v="20B" color="textInfo" accessibilityRole="none" maxFontSizeMultiplier={1}>
              旅
            </T>
          </View>
          <T v="20B">Tomotabi</T>
        </Row>
        <T v="30B">Plan the trip together</T>
        <T color="textSecondary">Pick a place, plan each day and split the cost with your group.</T>
        {!cloudReady && (
          <T v="14R" color="textTertiary">
            This is a test version. Apple and Google open a sample account with invented friends and trips.
          </T>
        )}
      </Col>
    </Screen>
  );
}
