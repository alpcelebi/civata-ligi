import { Platform } from 'react-native';

/**
 * Google'ın herkese açık TEST kimlikleri. Yayına kadar bunlar kullanılır;
 * gerçek kimlikler ortam değişkeniyle gelir, kodda durmaz.
 */
const TEST_REWARDED = {
  android: 'ca-app-pub-3940256099942544/5224354917',
  ios: 'ca-app-pub-3940256099942544/1712485313',
} as const;

const os = Platform.OS === 'ios' ? 'ios' : 'android';
const real = { android: process.env.EXPO_PUBLIC_ADMOB_REWARDED_ANDROID, ios: process.env.EXPO_PUBLIC_ADMOB_REWARDED_IOS }[os];

export const ADS = {
  rewardedUnitId: real || TEST_REWARDED[os],
  /** Test reklamında izin formu tanımlı değildir; gerçek kimlikte her zaman sorulur. */
  requireConsent: Boolean(real),
  /** iPhone'da kullanıcı takibi yok: takip izni istenmez, kişiselleştirilmemiş reklam gelir. */
  nonPersonalizedOnly: os === 'ios',
} as const;

/** Oyun motoru uygulamanın içinde gelir. iPhone'da yol, uygulama paketine göredir. */
export const ENGINE_URL = os === 'ios' ? 'engine/index.html' : 'file:///android_asset/engine/index.html';
export const ENGINE_DIR = os === 'ios' ? 'engine' : undefined;

/** Gizlilik, destek ve reklam bildirme sayfaları. İki mağaza da uygulama içinden erişim ister. */
const SITE = 'https://alpcelebi.github.io/civata-ligi';
export const LINKS = { privacy: `${SITE}/gizlilik.html`, support: `${SITE}/destek.html`, reportAd: `${SITE}/reklam-bildir.html` } as const;
