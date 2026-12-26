import { useEffect, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LINKS } from '../../config';
import type { Services } from '../../container';
import { boltsOf } from '../../domain/save';
import type { EngineMode } from '../../infrastructure/engine/messages';
import { Button } from '../components/Button';
import type { StringKey } from '../i18n/strings';
import { colors } from '../theme';

interface Props {
  services: Services;
  t: (key: StringKey, n?: number) => string;
  /** Son maçta kazanılan; reklamla ikiye katlanabilir. */
  earned: number;
  onEarnedUsed: () => void;
  onPlay: (mode: EngineMode) => Promise<void>;
  onShop: () => void;
}

export function HomeScreen({ services, t, earned, onEarnedUsed, onPlay, onShop }: Props) {
  const insets = useSafeAreaInsets();
  const [bolts, setBolts] = useState<number | null>(null);
  const [offer, setOffer] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [privacy, setPrivacy] = useState(false);

  useEffect(() => {
    let alive = true;
    void services.saves.load().then((s) => alive && setBolts(boltsOf(s)));
    // önceki oturumda ödenip teslim edilememiş cıvata varsa şimdi ver
    void services.shop
      .collect()
      .then(async (n) => {
        if (!alive || n === 0) return;
        setBolts(boltsOf(await services.saves.load()));
        setNote(t('bought', n));
      })
      .catch(() => {});
    void services.adPrivacy.needsPrivacyChoice().then((v) => alive && setPrivacy(v));
    void services.adBonus.offer(earned).then((n) => {
      if (!alive) return;
      setOffer(n);
      if (n > 0) void services.ads.prepare();
    });
    return () => {
      alive = false;
    };
  }, [services, earned, t]);

  const play = (mode: EngineMode) => {
    setBusy(true);
    void onPlay(mode);
  };
  const watch = async () => {
    setBusy(true);
    setNote('');
    try {
      const got = await services.adBonus.claim(earned);
      setNote(got > 0 ? t('granted', got) : t('noAd'));
      if (got > 0) {
        setBolts(boltsOf(await services.saves.load()));
        onEarnedUsed();
      }
    } catch {
      setNote(t('noAd'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.body, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <Image source={require('../../../assets/icon.png')} style={styles.logo} accessibilityIgnoresInvertColors />
      <Text style={styles.title}>{t('title')}</Text>
      <Text style={styles.bolts}>{bolts === null ? ' ' : t('bolts', bolts)}</Text>
      <View style={styles.list}>
        <Button label={t('quick')} onPress={() => play('duel')} disabled={busy} />
        <Button label={t('full')} onPress={() => play('full')} tone="side" disabled={busy} />
        {offer > 0 && <Button label={busy ? t('loadingAd') : t('watch', offer)} onPress={watch} tone="gold" disabled={busy} />}
        <Button label={t('shop')} onPress={onShop} tone="side" disabled={busy} />
        {privacy && (
          <Button label={t('adPrivacy')} onPress={() => void services.adPrivacy.openPrivacyChoice().catch(() => {})} tone="side" disabled={busy} />
        )}
      </View>
      <Text style={styles.note} accessibilityLiveRegion="polite">{note}</Text>
      <View style={styles.links}>
        {(['privacy', 'support', 'reportAd'] as const).map((k) => (
          <Pressable key={k} accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(LINKS[k]).catch(() => {})}>
            <Text style={styles.linkText}>{t(k)}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },
  body: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  logo: { width: 128, height: 128, borderRadius: 28 },
  title: { color: colors.ink, fontSize: 44, fontWeight: '900', marginTop: 12 },
  bolts: { color: colors.gold, fontSize: 20, fontWeight: '700', marginBottom: 24 },
  list: { width: '100%', maxWidth: 420, gap: 12 },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 },
  link: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10 },
  linkText: { color: colors.ink, fontSize: 14, textDecorationLine: 'underline' },
  note: { color: colors.ink, fontSize: 16, marginTop: 16, minHeight: 22 },
});
