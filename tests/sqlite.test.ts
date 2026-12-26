import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import type { SQLiteDatabase } from 'expo-sqlite';
import { MIGRATIONS } from '../src/infrastructure/sqlite/migrations';
import { SqliteLedger, SqliteSaveRepository, SqliteSettings } from '../src/infrastructure/sqlite/repositories';

/** Gerçek SQLite üzerinde, expo-sqlite arayüzünün kullandığımız kısmı. */
function fake() {
  const d = new DatabaseSync(':memory:');
  MIGRATIONS.forEach((m) => d.exec(m));
  type P = string | number;
  const db = {
    runAsync: async (q: string, ...p: P[]) => d.prepare(q).run(...p),
    getFirstAsync: async (q: string, ...p: P[]) => d.prepare(q).get(...p) ?? null,
    withExclusiveTransactionAsync: async (f: (tx: unknown) => Promise<void>) => {
      d.exec('BEGIN');
      try { await f(db); d.exec('COMMIT'); } catch (e) { d.exec('ROLLBACK'); throw e; }
    },
  };
  return { raw: d, db: db as unknown as SQLiteDatabase };
}
test('sqlite: kayit yazilir, okunur, cıvata deftere islenir', async () => {
  const { db } = fake();
  const s = new SqliteSaveRepository(db), l = new SqliteLedger(db);
  assert.equal(await s.load(), null);
  await s.store({ cv: 100, own: [3] });
  await s.store({ cv: 120, own: [3, 4] });
  await s.credit(50, 'ad_double', '2026-12-26');
  assert.deepEqual(await s.load(), { cv: 170, own: [3, 4] });
  assert.equal(await l.countOn('2026-12-26', 'ad_double'), 1);
  assert.equal(await l.countOn('2026-12-27', 'ad_double'), 0);
});
test('sqlite: defter yazilamazsa cıvata da verilmez', async () => {
  const { db, raw } = fake();
  const s = new SqliteSaveRepository(db);
  await s.store({ cv: 10 });
  raw.exec('DROP TABLE bolt_ledger');
  await assert.rejects(s.credit(50, 'x', 'd'));
  assert.deepEqual(await s.load(), { cv: 10 });
});
test('sqlite: ayar', async () => {
  const { db } = fake();
  const s = new SqliteSettings(db);
  await s.set('lang', 'tr'); await s.set('lang', 'en');
  assert.equal(await s.get('lang'), 'en');
  assert.equal(await s.get('yok'), null);
});
