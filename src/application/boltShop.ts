import type { PurchaseRepository, Store } from '../domain/ports';
import { dayKey } from '../domain/rewardPolicy';
import { PACKS, type BuyResult, type Pack } from '../domain/shop';

export interface ShopItem extends Pack {
  readonly price: string;
}

export class BoltShop {
  private queue: Promise<unknown> = Promise.resolve();
  private crediting: Promise<unknown> = Promise.resolve();
  private paused = false;

  constructor(
    private readonly store: Store,
    private readonly purchases: PurchaseRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** Oyun açıkken kaydı motor yazar; o sırada verilen cıvata ezilmesin diye teslim bekletilir. */
  pause() {
    this.paused = true;
    // yalnız o an yazılan teslimi bekler; mağaza bağlantısı takılsa da oyun açılır
    return this.crediting.then(() => undefined, () => undefined);
  }
  resume() {
    this.paused = false;
  }

  /** Yalnız mağazada gerçekten satışta olanlar listelenir. */
  async items(): Promise<ShopItem[]> {
    const prices = await this.store.prices(PACKS.map((p) => p.id));
    const list: ShopItem[] = [];
    for (const p of PACKS) {
      const price = prices.get(p.id);
      if (price) list.push({ ...p, price });
    }
    return list;
  }

  async buy(id: string): Promise<{ result: BuyResult; bolts: number }> {
    const result = await this.store.buy(id);
    return { result, bolts: await this.collect() };
  }

  /**
   * Ödenmiş işlemlerin cıvatasını verir, sonra mağazaya bildirir. Uygulama arada kapanırsa
   * işlem mağazada açık kalır, sonraki açılışta tamamlanır; anahtar sayesinde iki kez verilmez.
   */
  collect(): Promise<number> {
    const run = this.queue.then(() => this.settle());
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async settle(): Promise<number> {
    let total = 0;
    if (this.paused) return total;
    for (const p of await this.store.open()) {
      if (this.paused) break;
      const pack = PACKS.find((x) => x.id === p.productId);
      if (!pack || !p.paid) continue;
      const credit = this.purchases.creditOnce(p.key, pack.id, pack.bolts, dayKey(this.now()));
      this.crediting = credit.catch(() => undefined);
      if (await credit) total += pack.bolts;
      await this.store.finish(p).catch(() => undefined);
    }
    return total;
  }
}
