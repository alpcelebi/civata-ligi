import { AdBonus } from './application/adBonus';
import { BoltShop } from './application/boltShop';
import { ADS } from './config';
import type { AdPrivacy, RewardedAds, SaveRepository, SettingsRepository } from './domain/ports';
import { AdMobRewardedAds } from './infrastructure/ads/admobRewardedAds';
import { MobileStore } from './infrastructure/store/mobileStore';
import { openDatabase } from './infrastructure/sqlite/database';
import { SqliteLedger, SqlitePurchases, SqliteSaveRepository, SqliteSettings } from './infrastructure/sqlite/repositories';

export interface Services {
  readonly saves: SaveRepository;
  readonly settings: SettingsRepository;
  readonly ads: RewardedAds;
  readonly adPrivacy: AdPrivacy;
  readonly adBonus: AdBonus;
  readonly shop: BoltShop;
}

/** Somut sınıfların seçildiği tek yer. */
export async function createServices(): Promise<Services> {
  const db = await openDatabase();
  const saves = new SqliteSaveRepository(db);
  const ads = new AdMobRewardedAds(ADS);
  return {
    saves,
    ads,
    adPrivacy: ads,
    settings: new SqliteSettings(db),
    adBonus: new AdBonus(saves, new SqliteLedger(db), ads),
    shop: new BoltShop(new MobileStore(), new SqlitePurchases(db)),
  };
}
