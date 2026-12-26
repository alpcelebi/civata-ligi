import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, RewardedAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import type { AdPrivacy, RewardedAds } from '../../domain/ports';

const LOAD_TIMEOUT_MS = 15_000;

export class AdMobRewardedAds implements RewardedAds, AdPrivacy {
  private ad: Promise<RewardedAd | null> | null = null;
  private ready: Promise<boolean> | null = null;

  constructor(private readonly cfg: { rewardedUnitId: string; requireConsent: boolean; nonPersonalizedOnly: boolean }) {}

  /** İzin ekranı (Avrupa) sonra reklam servisi; izin yoksa reklam istenmez. */
  private init(): Promise<boolean> {
    return (this.ready ??= (async () => {
      try {
        if (this.cfg.requireConsent) {
          const info = await AdsConsent.gatherConsent().catch(() => AdsConsent.getConsentInfo());
          if (!info.canRequestAds) return false;
        }
        await mobileAds().initialize();
        return true;
      } catch {
        this.ready = null;
        return false;
      }
    })());
  }

  private load(): Promise<RewardedAd | null> {
    return new Promise((resolve) => {
      const ad = RewardedAd.createForAdRequest(this.cfg.rewardedUnitId, {
        requestNonPersonalizedAdsOnly: this.cfg.nonPersonalizedOnly,
      });
      const finish = (v: RewardedAd | null) => {
        clearTimeout(timer);
        offLoaded();
        offError();
        resolve(v);
      };
      const timer = setTimeout(() => finish(null), LOAD_TIMEOUT_MS);
      const offLoaded = ad.addAdEventListener(RewardedAdEventType.LOADED, () => finish(ad));
      const offError = ad.addAdEventListener(AdEventType.ERROR, () => finish(null));
      ad.load();
    });
  }

  async needsPrivacyChoice(): Promise<boolean> {
    if (!this.cfg.requireConsent) return false;
    const info = await AdsConsent.getConsentInfo().catch(() => null);
    return info?.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  }

  async openPrivacyChoice() {
    await AdsConsent.showPrivacyOptionsForm();
    // seçim değişmiş olabilir: eldeki reklamı bırak, izni yeniden sor
    this.ad = null;
    this.ready = null;
  }

  async prepare() {
    if (this.ad || !(await this.init())) return;
    this.ad ??= this.load();
  }

  async show(): Promise<boolean> {
    await this.prepare();
    const ad = await this.ad;
    this.ad = null;
    if (!ad) return false;
    return new Promise((resolve) => {
      let earned = false;
      const offs = [
        ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => void (earned = true)),
        ad.addAdEventListener(AdEventType.CLOSED, () => finish()),
        ad.addAdEventListener(AdEventType.ERROR, () => finish()),
      ];
      const finish = () => {
        offs.forEach((off) => off());
        resolve(earned);
      };
      ad.show().catch(finish);
    });
  }
}
