/** Satılan paketler. Fiyat burada yazmaz: oyuncunun ülkesindeki fiyat mağazadan gelir. Hepsi tekrar alınabilir. */
export interface Pack {
  readonly id: string;
  readonly bolts: number;
}

export const PACKS: readonly Pack[] = [
  { id: 'civata_5000', bolts: 5000 },
  { id: 'civata_15000', bolts: 15000 },
  { id: 'civata_40000', bolts: 40000 },
];

export interface StorePurchase {
  readonly productId: string;
  /** Mağazanın verdiği, işleme özel anahtar. Aynı işlem iki kez cıvata vermesin diye saklanır. */
  readonly key: string;
  /** Ödeme tamamlandı mı? Nakit ya da ebeveyn onayı bekliyorsa false. */
  readonly paid: boolean;
}

export type BuyResult = 'paid' | 'pending' | 'cancelled' | 'failed';
