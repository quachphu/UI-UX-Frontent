import qrcode from 'qrcode-generator';
import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { inviteLink, shareInvite } from '@/lib/share';
import { T } from '@/design/Text';
import { Button } from './buttons';
import { Sheet } from './Sheet';

/** QR picture. It stays dark on white in dark mode too, because scanners need that. */
export function Qr({ text, size = 200, label }: { text: string; size?: number; label: string }) {
  const { d, n } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    let path = '';
    for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (qr.isDark(y, x)) path += `M${x + 2} ${y + 2}h1v1h-1z`;
    return { d: path, n: count + 4 };
  }, [text]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ alignSelf: 'center', borderRadius: 12, overflow: 'hidden' }}>
      <Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}>
        <Rect width={n} height={n} fill="#FFFFFF" />
        <Path d={d} fill="#000000" />
      </Svg>
    </View>
  );
}

export function QrSheet({ open, onClose, code, name }: { open: boolean; onClose: () => void; code: string; name: string }) {
  return (
    <Sheet open={open} onClose={onClose} title={`Join ${name}`}>
      <Qr text={inviteLink(code)} label={`QR code for the trip ${code}`} />
      <T v="24B" center selectable>
        {code}
      </T>
      <T color="textSecondary" center>
        Your friend opens Tomotabi, taps the code sign and holds the camera here.
      </T>
      <Button type="secondary" icon="share-network" label="Share the link" onPress={() => void shareInvite(name, code)} />
    </Sheet>
  );
}
