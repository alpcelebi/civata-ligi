import {
  ErrorCode,
  fetchProducts,
  finishTransaction,
  getAvailablePurchases,
  getPendingTransactionsIOS,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  type Purchase,
} from 'expo-iap';
import { Platform } from 'react-native';
import type { Store } from '../../domain/ports';
import type { BuyResult, StorePurchase } from '../../domain/shop';

const ios = Platform.OS === 'ios';

export class MobileStore implements Store {
  private link: Promise<boolean> | null = null;
  private readonly seen = new Map<string, Purchase>();
  /** Az önce ödenen işlem, mağaza listesine geç düşse de teslim edilsin. */
  private readonly fresh = new Map<string, StorePurchase>();

  private connect(): Promise<boolean> {
    return (this.link ??= initConnection().then(
      (ok) => {
        if (!ok) this.link = null;
        return ok;
      },
      () => {
        this.link = null;
        return false;
      },
    ));
  }

  /** Android'de satın alma jetonu, iPhone'da işlem numarası her işlemde tektir. */
  private toDomain(p: Purchase): StorePurchase {
    const key = (ios ? p.id : p.purchaseToken) || p.id;
    this.seen.set(key, p);
    return { productId: p.productId, key, paid: p.purchaseState === 'purchased' };
  }

  async prices(ids: readonly string[]): Promise<ReadonlyMap<string, string>> {
    if (!(await this.connect())) return new Map();
    const list = (await fetchProducts({ skus: [...ids], type: 'in-app' })) ?? [];
    return new Map(list.map((p) => [p.id, p.displayPrice]));
  }

  async buy(id: string): Promise<BuyResult> {
    if (!(await this.connect())) return 'failed';
    return new Promise((resolve) => {
      const done = (r: BuyResult) => {
        ok.remove();
        bad.remove();
        resolve(r);
      };
      const ok = purchaseUpdatedListener((p) => {
        if (p.productId !== id) return;
        const d = this.toDomain(p);
        if (d.paid) this.fresh.set(d.key, d);
        done(d.paid ? 'paid' : 'pending');
      });
      const failed = (code: unknown) =>
        done(code === ErrorCode.UserCancelled ? 'cancelled' : code === ErrorCode.DeferredPayment ? 'pending' : code === ErrorCode.AlreadyOwned ? 'paid' : 'failed');
      const bad = purchaseErrorListener((e) => failed(e.code));
      requestPurchase({ request: { apple: { sku: id }, google: { skus: [id] } }, type: 'in-app' }).catch((e: { code?: unknown }) => failed(e?.code));
    });
  }

  async open(): Promise<readonly StorePurchase[]> {
    if (!(await this.connect())) return [];
    const owned = await getAvailablePurchases();
    const waiting: Purchase[] = ios ? await getPendingTransactionsIOS() : [];
    const all = new Map([...this.fresh.values(), ...[...owned, ...waiting].map((p) => this.toDomain(p))].map((p) => [p.key, p]));
    return [...all.values()];
  }

  async finish(p: StorePurchase) {
    const purchase = this.seen.get(p.key);
    if (!purchase) return;
    this.fresh.delete(p.key);
    await finishTransaction({ purchase, isConsumable: true });
    this.seen.delete(p.key);
  }
}
