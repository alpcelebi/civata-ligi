import type { Ledger, RewardedAds, SaveRepository } from '../domain/ports';
import { REWARD_RULES, adBonusAmount, dayKey } from '../domain/rewardPolicy';

export const AD_BONUS = 'ad_bonus';

export class AdBonus {
  constructor(
    private readonly saves: SaveRepository,
    private readonly ledger: Ledger,
    private readonly ads: RewardedAds,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async left(): Promise<number> {
    return Math.max(0, REWARD_RULES.maxPerDay - (await this.ledger.countOn(dayKey(this.now()), AD_BONUS)));
  }
  /** Oyuncuya teklif edilecek miktar; 0 ise bugünlük hak bitti. */
  async offer(earned: number): Promise<number> {
    return adBonusAmount(earned, await this.ledger.countOn(dayKey(this.now()), AD_BONUS));
  }

  /** Ana ekranda: reklam izlendiyse cıvatayı kayda ekler. */
  async claim(earned: number): Promise<number> {
    const amount = await this.offer(earned);
    if (amount === 0 || !(await this.ads.show())) return 0;
    await this.saves.credit(amount, AD_BONUS, dayKey(this.now()));
    return amount;
  }

  /** Oyun açıkken kaydı motor yazar: burada yalnız hak düşülür, verilen miktarı motor kendi kaydına ekler. */
  async claimInGame(earned: number): Promise<number> {
    const amount = await this.offer(earned);
    if (amount === 0 || !(await this.ads.show())) return 0;
    await this.ledger.note(amount, AD_BONUS, dayKey(this.now()));
    return amount;
  }
}
