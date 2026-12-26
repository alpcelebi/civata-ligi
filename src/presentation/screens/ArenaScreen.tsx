import { useKeepAwake } from 'expo-keep-awake';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { ENGINE_DIR, ENGINE_URL } from '../../config';
import type { AdBonus } from '../../application/adBonus';
import type { RewardedAds, SaveRepository } from '../../domain/ports';
import { parseSave } from '../../domain/save';
import { parseEngineMessage, startScript, type EngineMode } from '../../infrastructure/engine/messages';
import { Button } from '../components/Button';
import type { StringKey } from '../i18n/strings';
import { colors } from '../theme';

interface Props {
  mode: EngineMode;
  saves: SaveRepository;
  ads: RewardedAds;
  adBonus: AdBonus;
  /** Seslendirme dili */
  lang: string;
  t: (key: StringKey) => string;
  onExit: (lastReward: number) => void;
}

export function ArenaScreen({ mode, saves, ads, adBonus, lang, t, onExit }: Props) {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  // iPhone çentiği oyunun üst çubuğunu kapatmasın
  const notch = Platform.OS === 'ios' && { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right };
  const web = useRef<WebView<object>>(null);
  const reward = useRef(0);
  const writes = useRef<Promise<unknown>>(Promise.resolve());
  const booted = useRef(false);
  const watching = useRef(false);
  const [state, setState] = useState<'loading' | 'playing' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (booted.current) web.current?.injectJavaScript('HOST.back();true;');
      else onExit(0);
      return true;
    });
    return () => sub.remove();
  }, [onExit]);

  const onMessage = async (e: WebViewMessageEvent) => {
    const m = parseEngineMessage(e.nativeEvent.data);
    switch (m?.t) {
      case 'ready':
        // önce bekleyen yazma bitsin, sonra kayıt okunsun
        await writes.current;
        web.current?.injectJavaScript(startScript(mode, await saves.load(), lang, Platform.OS === 'ios', await adBonus.left()));
        break;
      case 'booted':
        booted.current = true;
        setState('playing');
        void ads.prepare();
        break;
      case 'save': {
        const save = parseSave(m.data);
        if (save) writes.current = writes.current.then(() => saves.store(save)).catch((err) => console.warn('save', err));
        break;
      }
      case 'reward':
        reward.current = m.amount;
        break;
      case 'ad': {
        if (watching.current) break;
        watching.current = true;
        const given = await adBonus.claimInGame(m.amount).catch(() => 0);
        watching.current = false;
        web.current?.injectJavaScript(`HOST.adDone(${given},${await adBonus.left()});true;`);
        void ads.prepare();
        break;
      }
      case 'error':
        console.warn('engine', m.message);
        if (!booted.current) setState('failed');
        break;
      case 'exit':
        await writes.current;
        onExit(reward.current);
        break;
    }
  };

  const restart = () => {
    booted.current = false;
    setState('loading');
    setAttempt((n) => n + 1);
  };

  return (
    <View style={[styles.root, notch]}>
      <StatusBar hidden />
      <NavigationBar hidden />
      <WebView<object>
        key={attempt}
        ref={web}
        source={{ uri: ENGINE_URL }}
        originWhitelist={['file://*']}
        onMessage={onMessage}
        onRenderProcessGone={restart}
        onError={() => setState('failed')}
        allowFileAccess
        allowingReadAccessToURL={ENGINE_DIR}
        allowsInlineMediaPlayback
        bounces={false}
        scrollEnabled={false}
        contentInsetAdjustmentBehavior="never"
        onContentProcessDidTerminate={restart}
        domStorageEnabled
        mediaPlaybackRequiresUserAction={false}
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        setSupportMultipleWindows={false}
        textZoom={100}
        style={styles.web}
      />
      {state !== 'playing' && (
        <View style={styles.cover}>
          <Text style={styles.text}>{t(state === 'failed' ? 'failed' : 'loading')}</Text>
          {state === 'failed' && (
            <>
              <Button label={t('retry')} onPress={restart} />
              <Button label={t('back')} onPress={() => onExit(0)} tone="side" />
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },
  web: { flex: 1, backgroundColor: '#b9604a' },
  cover: { ...StyleSheet.absoluteFill, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center', gap: 12 },
  text: { color: colors.ink, fontSize: 22, fontWeight: '900' },
});
