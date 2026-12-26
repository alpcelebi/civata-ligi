/**
 * Ödüllü reklam: maçta kazanılan kadar cıvata daha verir. Az kazanılan maçta ve maç dışında
 * alt sınır geçerlidir. Günlük sınır, reklamla satılık paketlerin ve robotların değerini bozmamak için.
 */
export const REWARD_RULES = { maxPerDay: 15, minBolts: 150, maxBolts: 500 } as const;

export function adBonusAmount(earned: number, claimsToday: number): number {
  if (claimsToday >= REWARD_RULES.maxPerDay) return 0;
  const n = Number.isFinite(earned) ? Math.floor(earned) : 0;
  return Math.min(Math.max(n, REWARD_RULES.minBolts), REWARD_RULES.maxBolts);
}

export const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
