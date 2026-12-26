/** Motordan gelen mesajlar. Tanınmayan her şey yok sayılır. */
export type EngineMessage =
  | { t: 'ready' }
  | { t: 'booted' }
  | { t: 'exit' }
  | { t: 'save'; data: string }
  | { t: 'reward'; amount: number }
  /** Oyun içindeki "Reklam izle" düğmesi */
  | { t: 'ad'; amount: number }
  | { t: 'error'; message: string };

export type EngineMode = 'duel' | 'full';

export function parseEngineMessage(raw: string): EngineMessage | null {
  try {
    const m = JSON.parse(raw) as Record<string, unknown> | null;
    switch (m?.t) {
      case 'ready':
      case 'booted':
      case 'exit':
        return { t: m.t };
      case 'save':
        return typeof m.data === 'string' ? { t: 'save', data: m.data } : null;
      case 'reward':
      case 'ad':
        return typeof m.amount === 'number' && Number.isFinite(m.amount) ? { t: m.t, amount: m.amount } : null;
      case 'error':
        return { t: 'error', message: String(m.message) };
      default:
        return null;
    }
  } catch {
    return null;
  }
}

/** Kod olarak gömülen JSON: satır ayırıcılar kaçırılır. */
export const startScript = (mode: EngineMode, save: unknown, lang: string, exitButton = false, adsLeft = 0): string => {
  const cfg = JSON.stringify({ mode, lang, exitButton, adsLeft, save: save === null ? null : JSON.stringify(save) })
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return `window.HOST&&HOST.start(${cfg});true;`;
};
