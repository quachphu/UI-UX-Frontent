import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Platform, Share } from 'react-native';

import { Button } from '@/components/buttons';
import { Input } from '@/components/forms';
import { EmptyState, Group, ListRow } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { setProfile } from '@/data/actions';
import { dropFile } from '@/data/files';
import type { Profile } from '@/data/state';
import { newId, useStore } from '@/data/store';
import { Icon, type IconName } from '@/design/Icon';
import { Card, Row } from '@/design/layout';
import { T } from '@/design/Text';
import { confirmOwner } from '@/features/AppLock';
import { useFilePicker } from '@/features/picture';
import { formatDate, localDate } from '@/domain/dates';

type Doc = Profile['documents'][number];
const icons: Record<Doc['kind'], IconName> = { passport: 'identification-card', insurance: 'file-text', railpass: 'train', contact: 'shield-check', other: 'file-text' };
const useful = [
  { kind: 'passport', title: 'Passport', detail: 'Hotels ask for it when you check in' },
  { kind: 'insurance', title: 'Travel insurance', detail: 'The number to call is on it' },
  { kind: 'railpass', title: 'Rail pass', detail: 'Show it at the gate from the app' },
  { kind: 'contact', title: 'Emergency contact', detail: 'Your group can call them for you' },
] as const;

/** 12.5. The files stay in the private folder of the app, and open after a face or phone code. */
export default function Documents() {
  const docs = useStore((s) => s.profile.documents);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState<Doc>();
  const [contact, setContact] = useState(false);
  const [adding, setAdding] = useState<{ kind: Doc['kind']; title: string }>({ kind: 'other', title: 'Document' });
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const picker = useFilePicker((f) => {
    const pdf = /\.pdf$/i.test(f.name);
    setProfile(
      (p) => void p.documents.push({ id: newId(), ...adding, title: adding.kind === 'other' ? f.name.replace(/\.\w+$/, '') : adding.title, detail: `${pdf ? 'PDF' : 'Photo'}, added ${formatDate(localDate(new Date()))}`, uri: f.uri }),
    );
    toast('Saved on this phone');
  });
  const add = (x: { kind: Doc['kind']; title: string }) => {
    if (x.kind === 'contact') return setContact(true);
    setAdding({ kind: x.kind, title: x.title });
    picker.open();
  };
  const view = async (d: Doc) => {
    if (!(await confirmOwner(`Open ${d.title}`))) return;
    setShown(d);
    setOpen(true);
  };
  const missing = useful.filter((u) => !docs.some((d) => d.kind === u.kind));
  const pdf = /\.pdf$/i.test(shown?.uri ?? '');
  return (
    <Screen
      testID="documents"
      top={<TopBar title="Travel documents" fallback="/profile" />}
      sheets={
        <>
          {picker.sheet}
          <Sheet open={contact} onClose={() => setContact(false)} title="Emergency contact">
            <Input label="Name" value={name} onChangeText={setName} maxLength={40} />
            <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" helper="With the country code, like +81" />
            <Button
              label="Save the contact"
              disabled={!name.trim() || phone.replace(/\D/g, '').length < 7}
              onPress={() => {
                setProfile((p) => void p.documents.push({ id: newId(), kind: 'contact', title: 'Emergency contact', detail: `${name.trim()}, ${phone.trim()}` }));
                setContact(false);
                toast('Saved on this phone');
              }}
            />
          </Sheet>
          <Sheet open={open} onClose={() => setOpen(false)} title={shown?.title ?? ''}>
            {shown?.uri && !pdf && <Image source={{ uri: shown.uri }} accessibilityLabel={shown.title} contentFit="contain" style={{ width: '100%', height: 320 }} />}
            <T color="textSecondary">{shown?.detail}</T>
            {!shown?.uri && shown?.kind !== 'contact' && (
              <T v="14R" color="textTertiary">
                This is a sample without a file.
              </T>
            )}
            {shown?.kind === 'contact' && (
              <Button
                label="Call"
                onPress={() =>
                  void Linking.openURL(
                    `tel:${shown.detail
                      .split(', ')
                      .at(-1)
                      ?.replace(/[^\d+]/g, '')}`,
                  )
                }
              />
            )}
            {pdf && Platform.OS === 'ios' && <Button label="Open the PDF" icon="arrow-square-out" onPress={() => void Share.share({ url: shown!.uri! })} />}
            <Button
              type="secondary"
              label="Remove from this phone"
              icon="trash"
              onPress={() => {
                setProfile((p) => void (p.documents = p.documents.filter((d) => d.id !== shown?.id)));
                dropFile(shown?.uri);
                setOpen(false);
                toast(`${shown?.title} is removed`);
              }}
            />
          </Sheet>
        </>
      }
    >
      <T color="textSecondary">Locked on this phone and never shared with your group.</T>
      <Card>
        <Row gap={12}>
          <Icon name="lock" color="iconInfo" />
          <T v="14M" style={{ flex: 1 }}>
            Opens with your face or phone code
          </T>
        </Row>
      </Card>
      {docs.length > 0 ? (
        <Group title="Yours">
          {docs.map((d) => (
            <ListRow key={d.id} icon={icons[d.kind]} title={d.title} subtitle={d.detail} trailing="Saved" onPress={() => void view(d)} />
          ))}
        </Group>
      ) : (
        <EmptyState icon="identification-card" title="Nothing saved yet" text="Keep a photo of your passport and insurance here." />
      )}
      {missing.length > 0 && (
        <Group title="Useful to add">
          {missing.map((u) => (
            <ListRow key={u.kind} icon={icons[u.kind]} title={u.title} subtitle={u.detail} onPress={() => add(u)} />
          ))}
        </Group>
      )}
      <Button type="secondary" label="Add a document" icon="plus" onPress={() => add({ kind: 'other', title: 'Document' })} />
    </Screen>
  );
}
