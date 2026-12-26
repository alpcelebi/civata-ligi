import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import type { SQLiteDatabase } from 'expo-sqlite';
import { BoltShop } from '../src/application/boltShop';
import type { Store } from '../src/domain/ports';
import type { StorePurchase } from '../src/domain/shop';
import { MIGRATIONS } from '../src/infrastructure/sqlite/migrations';
import { SqlitePurchases, SqliteSaveRepository } from '../src/infrastructure/sqlite/repositories';

function setup(open: StorePurchase[], opts: { finishFails?: boolean } = {}) {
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
  } as unknown as SQLiteDatabase;
  const finished: string[] = [];
  const store: Store = {
    prices: async () => new Map([['civata_5000', '₺19,99'], ['yabanci', '1']]),
    buy: async () => 'paid',
    open: async () => [...open],
    finish: async (p) => {
      if (opts.finishFails) throw new Error('ag yok');
      finished.push(p.key);
      open.splice(open.findIndex((x) => x.key === p.key), 1);
    },
  };
  const saves = new SqliteSaveRepository(db);
  return { shop: new BoltShop(store, new SqlitePurchases(db)), saves, finished, open, opts, raw: d };
}
const five = (key: string, paid = true): StorePurchase => ({ productId: 'civata_5000', key, paid });

test('satis: odenen verilir ve tuketilir, tekrar alinabilir', async () => {
  const s = setup([five('t1')]);
  await s.saves.store({ cv: 10, own: [1] });
  assert.deepEqual(await s.shop.buy('civata_5000'), { result: 'paid', bolts: 5000 });
  assert.deepEqual(s.finished, ['t1']);
  s.open.push(five('t2'));
  assert.equal(await s.shop.collect(), 5000);
  assert.deepEqual(await s.saves.load(), { cv: 10010, own: [1] });
});
test('satis: magazaya bildirim basarisizsa cıvata iki kez verilmez, bildirim sonra yapilir', async () => {
  const s = setup([five('t1')], { finishFails: true });
  assert.equal(await s.shop.collect(), 5000);
  s.opts.finishFails = false;
  assert.equal(await s.shop.collect(), 0);
  assert.equal((await s.saves.load())?.cv, 5000);
  assert.deepEqual(s.finished, ['t1']);
});
test('satis: ayni anda iki toplama tek sefer verir', async () => {
  const s = setup([five('t1')]);
  const r = await Promise.all([s.shop.collect(), s.shop.collect()]);
  assert.equal(r[0] + r[1], 5000);
});
test('satis: onay bekleyen ve taninmayan urun cıvata vermez, kapatilmaz', async () => {
  const s = setup([five('t1', false), { productId: 'baska', key: 'x', paid: true }]);
  assert.equal(await s.shop.collect(), 0);
  assert.deepEqual(s.finished, []);
});
test('satis: oyun acikken teslim bekler, cikinca gelir', async () => {
  const s = setup([five('t1')]);
  await s.shop.pause();
  assert.equal(await s.shop.collect(), 0);
  assert.equal(s.open.length, 1);
  s.shop.resume();
  assert.equal(await s.shop.collect(), 5000);
});
test('satis: yalniz magazada olan paketler listelenir', async () => {
  assert.deepEqual((await setup([]).shop.items()).map((p) => [p.id, p.price]), [['civata_5000', '₺19,99']]);
});
test('satis: kayit yazilamazsa islem acik kalir', async () => {
  const s = setup([five('t1')]);
  s.raw.exec('DROP TABLE bolt_ledger');
  await assert.rejects(s.shop.collect());
  assert.equal(s.open.length, 1);
  assert.equal(await s.saves.load(), null);
});
test('satis: magaza baglantisi takilsa da oyun acilir', async () => {
  const s = setup([]);
  (s.shop as unknown as { store: Store }).store.open = () => new Promise(() => {});
  void s.shop.collect();
  await s.shop.pause();
});
