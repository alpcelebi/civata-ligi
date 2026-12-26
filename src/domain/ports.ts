import type { GameSave } from './save';
import type { BuyResult, StorePurchase } from './shop';

export interface SaveRepository {
  load(): Promise<GameSave | null>;
  store(save: GameSave): Promise<void>;
  /** Cıvata ekler ve deftere işler; ikisi tek işlemde olur. */
  credit(amount: number, reason: string, day: string): Promise<GameSave>;
}

export interface Ledger {
  countOn(day: string, reason: string): Promise<number>;
  /** Yalnız deftere yazar; cıvatayı oyun motoru kendi kaydına ekler. */
  note(amount: number, reason: string, day: string): Promise<void>;
}

export interface SettingsRepository {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
}

export interface RewardedAds {
  prepare(): Promise<void>;
  /** Oyuncu ödülü hak edecek kadar izlediyse true. */
  show(): Promise<boolean>;
}

/** Oyuncu reklam iznini sonradan değiştirebilmeli. */
export interface AdPrivacy {
  needsPrivacyChoice(): Promise<boolean>;
  openPrivacyChoice(): Promise<void>;
}

/** Google Play ya da App Store. */
export interface Store {
  /** Ürün kimliği -> mağazadaki yazılı fiyat. Mağaza kapalıysa boş. */
  prices(ids: readonly string[]): Promise<ReadonlyMap<string, string>>;
  buy(id: string): Promise<BuyResult>;
  /** Ödenmiş ama cıvatası verilmemiş olabilecek işlemler. */
  open(): Promise<readonly StorePurchase[]>;
  /** Mağazaya "teslim edildi" der, paket yeniden alınabilir olur. */
  finish(p: StorePurchase): Promise<void>;
}

export interface PurchaseRepository {
  /** İşlemi ve cıvatayı birlikte yazar. Bu anahtar daha önce işlendiyse false döner, cıvata vermez. */
  creditOnce(key: string, productId: string, bolts: number, day: string): Promise<boolean>;
}
