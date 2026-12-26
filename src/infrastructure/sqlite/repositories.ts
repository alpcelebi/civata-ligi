import type { SQLiteDatabase } from 'expo-sqlite';
import type { Ledger, PurchaseRepository, SaveRepository, SettingsRepository } from '../../domain/ports';
import { addBolts, parseSave, type GameSave } from '../../domain/save';

type Runner = Pick<SQLiteDatabase, 'runAsync' | 'getFirstAsync'>;

const addLedger = (db: Runner, amount: number, reason: string, day: string) =>
  db.runAsync('INSERT INTO bolt_ledger (amount, reason, day, created_at) VALUES (?, ?, ?, ?)', amount, reason, day, Date.now());

const readSave = async (db: Runner): Promise<GameSave | null> => {
  const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM save_state WHERE id = 1');
  return row ? parseSave(row.data) : null;
};
const writeSave = (db: Runner, save: GameSave) =>
  db.runAsync(
    `INSERT INTO save_state (id, data, updated_at) VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
    JSON.stringify(save),
    Date.now(),
  );

export class SqliteSaveRepository implements SaveRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  load() {
    return readSave(this.db);
  }
  async store(save: GameSave) {
    await writeSave(this.db, save);
  }
  async credit(amount: number, reason: string, day: string): Promise<GameSave> {
    let next: GameSave = {};
    await this.db.withExclusiveTransactionAsync(async (tx) => {
      next = addBolts(await readSave(tx), amount);
      await writeSave(tx, next);
      await addLedger(tx, amount, reason, day);
    });
    return next;
  }
}

export class SqlitePurchases implements PurchaseRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async creditOnce(key: string, productId: string, bolts: number, day: string) {
    let fresh = false;
    await this.db.withExclusiveTransactionAsync(async (tx) => {
      const r = await tx.runAsync('INSERT OR IGNORE INTO purchase (key, product_id, bolts, created_at) VALUES (?, ?, ?, ?)', key, productId, bolts, Date.now());
      fresh = r.changes > 0;
      if (!fresh) return;
      await writeSave(tx, addBolts(await readSave(tx), bolts));
      await addLedger(tx, bolts, `iap:${productId}`, day);
    });
    return fresh;
  }
}

export class SqliteLedger implements Ledger {
  constructor(private readonly db: SQLiteDatabase) {}
  async countOn(day: string, reason: string) {
    const r = await this.db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM bolt_ledger WHERE day = ? AND reason = ?', day, reason);
    return r?.n ?? 0;
  }
  async note(amount: number, reason: string, day: string) {
    await addLedger(this.db, amount, reason, day);
  }
}

export class SqliteSettings implements SettingsRepository {
  constructor(private readonly db: SQLiteDatabase) {}
  async get(key: string) {
    return (await this.db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key))?.value ?? null;
  }
  async set(key: string, value: string) {
    await this.db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value);
  }
}
