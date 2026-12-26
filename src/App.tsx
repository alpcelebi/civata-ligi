import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createServices, type Services } from './container';
import type { EngineMode } from './infrastructure/engine/messages';
import { Button } from './presentation/components/Button';
import { APP_LANG, translate, type StringKey } from './presentation/i18n/strings';
import { ArenaScreen } from './presentation/screens/ArenaScreen';
import { HomeScreen } from './presentation/screens/HomeScreen';
import { ShopScreen } from './presentation/screens/ShopScreen';
import { colors } from './presentation/theme';

export default function App() {
  const [services, setServices] = useState<Services | null>(null);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<EngineMode | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [earned, setEarned] = useState(0);

  const init = useCallback(() => {
    setFailed(false);
    createServices()
      .then((s) => {
        setServices(s);
      })
      .catch((e) => {
        console.warn('init', e);
        setFailed(true);
      });
  }, []);
  useEffect(init, [init]);

  const t = useCallback((key: StringKey, n?: number) => translate(APP_LANG, key, n), []);
  const play = async (m: EngineMode) => {
    await services?.shop.pause();
    setMode(m);
  };
  const exit = useCallback(
    (reward: number) => {
      services?.shop.resume();
      setEarned(reward);
      setMode(null);
    },
    [services],
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {services === null ? (
        <View style={{ flex: 1, backgroundColor: colors.dark, justifyContent: 'center', padding: 24, gap: 12 }}>
          {failed && <Text style={{ color: colors.ink, fontSize: 20, textAlign: 'center' }}>{t('failed')}</Text>}
          {failed && <Button label={t('retry')} onPress={init} />}
        </View>
      ) : mode ? (
        <ArenaScreen mode={mode} lang={APP_LANG} saves={services.saves} ads={services.ads} adBonus={services.adBonus} t={t} onExit={exit} />
      ) : shopOpen ? (
        <ShopScreen services={services} t={t} onBack={() => setShopOpen(false)} />
      ) : (
        <HomeScreen services={services} t={t} earned={earned} onEarnedUsed={() => setEarned(0)} onPlay={play} onShop={() => setShopOpen(true)} />
      )}
    </SafeAreaProvider>
  );
}
