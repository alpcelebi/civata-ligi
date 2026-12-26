/** Oyun kaydı. Motorun bilmediğimiz alanları da korunur. */
export interface GameSave {
  readonly cv?: number;
  readonly own?: readonly number[];
  readonly [key: string]: unknown;
}

export function parseSave(json: string): GameSave | null {
  try {
    const v: unknown = JSON.parse(json);
    return v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as GameSave) : null;
  } catch {
    return null;
  }
}

export const boltsOf = (s: GameSave | null): number =>
  typeof s?.cv === 'number' && Number.isFinite(s.cv) ? Math.max(0, Math.floor(s.cv)) : 0;

export const addBolts = (s: GameSave | null, amount: number): GameSave => ({ ...s, cv: boltsOf(s) + amount });
