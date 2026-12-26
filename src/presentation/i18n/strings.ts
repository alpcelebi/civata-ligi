const en = {
  title: 'CIVATA LİGİ',
  bolts: '{n} bolts',
  quick: 'Quick fight',
  full: 'Full game',
  watch: 'Watch an ad: +{n} bolts',
  loadingAd: 'Loading ad…',
  granted: '+{n} bolts added',
  noAd: 'No ad available right now',
  loading: 'Oiling the robots…',
  failed: 'The game could not start.',
  retry: 'Try again',
  back: 'Back',
  adPrivacy: 'Ad privacy choices',
  shop: 'Get bolts',
  shopLoading: 'Opening the store…',
  shopClosed: 'The store is not available right now.',
  pack: '{n} bolts',
  buying: 'Processing…',
  bought: '+{n} bolts added',
  payPending: 'Payment is waiting for approval. Bolts arrive once it goes through.',
  payFailed: 'The purchase did not go through.',
  privacy: 'Privacy policy',
  support: 'Support',
  reportAd: 'Report an ad',
};
export type StringKey = keyof typeof en;
const tr: Record<StringKey, string> = {
  title: 'CIVATA LİGİ',
  bolts: '{n} cıvata',
  quick: 'Hızlı dövüş',
  full: 'Tüm oyun',
  watch: 'Reklam izle: +{n} cıvata',
  loadingAd: 'Reklam yükleniyor…',
  granted: '+{n} cıvata eklendi',
  noAd: 'Şu an reklam yok',
  loading: 'Robotlar yağlanıyor…',
  failed: 'Oyun başlatılamadı.',
  retry: 'Tekrar dene',
  back: 'Geri',
  adPrivacy: 'Reklam gizlilik seçimleri',
  shop: 'Cıvata al',
  shopLoading: 'Mağaza açılıyor…',
  shopClosed: 'Mağaza şu an açılamıyor.',
  pack: '{n} cıvata',
  buying: 'İşleniyor…',
  bought: '+{n} cıvata eklendi',
  payPending: 'Ödeme onay bekliyor. Tamamlanınca cıvataların gelecek.',
  payFailed: 'Satın alma tamamlanamadı.',
  privacy: 'Gizlilik politikası',
  support: 'Destek',
  reportAd: 'Reklam bildir',
};
export const STRINGS = { en, tr } as const;
export type Lang = keyof typeof STRINGS;

/** Oyun yalnız Türkçe yayınlanıyor. İngilizce metinler ileride gerekirse diye duruyor. */
export const APP_LANG: Lang = 'tr';

export const translate = (lang: Lang, key: StringKey, n?: number): string =>
  STRINGS[lang][key].replace('{n}', n === undefined ? '' : n.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US'));
