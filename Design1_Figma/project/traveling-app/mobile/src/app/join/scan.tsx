import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Linking, Platform, View } from 'react-native';

import { Button } from '@/components/buttons';
import { Screen, TopBar } from '@/components/screen';
import { toast } from '@/components/Toast';
import { findTrip } from '@/data/join';
import { Icon } from '@/design/Icon';
import { T } from '@/design/Text';
import { useTheme } from '@/design/theme';
import { swap } from '@/lib/nav';

/** The code is alone in the QR picture, or at the end of an invite link. */
export const codeFrom = (text: string) => /(?:^|\/join\/)([A-Z0-9]{6})(?:[/?#]|$)/i.exec(text.trim())?.[1]?.toUpperCase();

/** 2.4 */
export default function Scan() {
  const { c } = useTheme();
  const [permission, ask] = useCameraPermissions();
  const [on, setOn] = useState(true);
  const last = useRef('');
  const found = async (text: string) => {
    if (text === last.current) return;
    last.current = text;
    const code = codeFrom(text);
    if (!code) return toast('This is not a trip code', { problem: true });
    const r = await findTrip(code);
    if (!r.ok && r.reason === 'unknown') return toast('No trip has this code', { problem: true });
    setOn(false);
    swap(`/join/${code}`);
  };
  const live = Platform.OS !== 'web' && permission?.granted;
  return (
    <Screen
      fixed
      top={<TopBar title="Scan a code" close fallback="/join/code" />}
      bottom={
        <>
          {permission && !permission.granted && Platform.OS !== 'web' && <Button label="Turn on the camera" icon="camera" onPress={() => void (permission.canAskAgain ? ask() : Linking.openSettings())} />}
          <Button type="secondary" label="Type the code" onPress={() => swap('/join/code')} />
        </>
      }
    >
      <View style={{ flex: 1, padding: 16, gap: 16 }}>
        <T color="textSecondary">Hold the camera over the code on your friend’s phone.</T>
        <View style={{ flex: 1, maxHeight: 420, borderRadius: 16, overflow: 'hidden', backgroundColor: c.surfaceSecondaryHover, alignItems: 'center', justifyContent: 'center' }}>
          {live && on ? <CameraView style={{ position: 'absolute', inset: 0 }} barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={(e) => void found(e.data)} /> : <Icon name="qr-code" size={96} color="iconSubtle" />}
          {live && <View style={{ width: 200, height: 200, borderRadius: 24, borderWidth: 4, borderColor: '#FFFFFF' }} />}
        </View>
      </View>
    </Screen>
  );
}
