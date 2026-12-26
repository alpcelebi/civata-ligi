import { useCallback, useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ShopItem } from '../../application/boltShop';
import type { Services } from '../../container';
import { boltsOf } from '../../domain/save';
import { Button } from '../components/Button';
import type { StringKey } from '../i18n/strings';
import { colors } from '../theme';

interface Props {
  services: Services;
  t: (key: StringKey, n?: number) => string;
  onBack: () => void;
}

export function ShopScreen({ services, t, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<ShopItem[] | null>(null);
  const [bolts, setBolts] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const refresh = useCallback(async () => {
    setBolts(boltsOf(await services.saves.load()));
    setItems(await services.shop.items().catch(() => []));
  }, [services]);
  useEffect(() => void refresh(), [refresh]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!busy) onBack();
      return true;
    });
    return () => sub.remove();
  }, [busy, onBack]);

  const run = async (job: () => Promise<string>) => {
    setBusy(true);
    setNote(t('buying'));
    setNote(await job().catch(() => t('payFailed')));
    await refresh();
    setBusy(false);
  };
  const buy = (id: string) =>
    run(async () => {
      const r = await services.shop.buy(id);
      if (r.bolts > 0) return t('bought', r.bolts);
      return r.result === 'cancelled' ? '' : t(r.result === 'failed' ? 'payFailed' : 'payPending');
    });

  return (
    <ScrollView style={styles.root} contentContainerStyle={[styles.body, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <Text style={styles.title}>{t('shop')}</Text>
      <Text style={styles.bolts}>{bolts === null ? ' ' : t('bolts', bolts)}</Text>
      <View style={styles.list}>
        {items === null && <Text style={styles.note}>{t('shopLoading')}</Text>}
        {items?.length === 0 && <Text style={styles.note}>{t('shopClosed')}</Text>}
        {items?.map((p) => (
          <View key={p.id} style={styles.row}>
            <Text style={styles.name}>{t('pack', p.bolts)}</Text>
            <Button label={p.price} onPress={() => void buy(p.id)} tone="gold" disabled={busy} />
          </View>
        ))}
        <Text style={styles.note} accessibilityLiveRegion="polite">{note}</Text>
        <Button label={t('back')} onPress={onBack} tone="side" disabled={busy} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },
  body: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  title: { color: colors.ink, fontSize: 36, fontWeight: '900' },
  bolts: { color: colors.gold, fontSize: 20, fontWeight: '700', marginBottom: 20 },
  list: { width: '100%', maxWidth: 480, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.panel, borderRadius: 6, paddingLeft: 16, padding: 8 },
  name: { flex: 1, color: colors.ink, fontSize: 18, fontWeight: '700' },
  note: { color: colors.ink, fontSize: 16, minHeight: 22, textAlign: 'center' },
});
