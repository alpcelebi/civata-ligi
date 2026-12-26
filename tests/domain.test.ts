import assert from 'node:assert/strict';
import test from 'node:test';
import { AdBonus } from '../src/application/adBonus';
import { adBonusAmount } from '../src/domain/rewardPolicy';
import { addBolts, boltsOf, parseSave, type GameSave } from '../src/domain/save';
import { parseEngineMessage, startScript } from '../src/infrastructure/engine/messages';
import { STRINGS, APP_LANG, translate } from '../src/presentation/i18n/strings';

test('odul: kazanc kadar, taban 150, tavan 500, gunde 15', () => {
  assert.equal(adBonusAmount(60, 0), 150);
  assert.equal(adBonusAmount(320, 0), 320);
  assert.equal(adBonusAmount(9000, 0), 500);
  assert.equal(adBonusAmount(60, 15), 0);
  assert.equal(adBonusAmount(-1, 0), 150);
  assert.equal(adBonusAmount(NaN, 0), 150);
});
test('kayit: bozuk veri oyunu dusurmez, bilinmeyen alan korunur', () => {
  assert.equal(parseSave('{bozuk'), null);
  assert.equal(parseSave('[1]'), null);
  assert.equal(boltsOf({ cv: NaN }), 0);
  assert.deepEqual(addBolts({ cv: 10, xp: { 1: 5 } }, 5), { cv: 15, xp: { 1: 5 } });
});
const setup = (watched: boolean) => {
  let save: GameSave = { cv: 100 };
  const log: string[] = [];
  const saves = { load: async () => save, store: async (s: GameSave) => void (save = s), credit: async (n: number, r: string) => { log.push(r); return (save = addBolts(save, n)); } };
  const uc = new AdBonus(saves, { countOn: async () => log.length, note: async (_n: number, r: string) => void log.push(r) }, { prepare: async () => {}, show: async () => watched });
  return { uc, get: () => save };
};
test('reklam izlenince verilir, kapatilinca verilmez, 15ten sonra biter', async () => {
  const a = setup(true);
  for (let i = 0; i < 17; i++) await a.uc.claim(200);
  assert.equal(a.get().cv, 3100);
  assert.equal(await a.uc.left(), 0);
  const c = setup(true);
  assert.equal(await c.uc.claimInGame(200), 200);
  assert.equal(c.get().cv, 100);
  assert.equal(await c.uc.left(), 14);
  const b = setup(false);
  assert.equal(await b.uc.claim(40), 0);
  assert.equal(b.get().cv, 100);
});
test('kopru: tanimadigi mesaji yok sayar, kayit guvenle gomulur', () => {
  assert.equal(parseEngineMessage('x'), null);
  assert.equal(parseEngineMessage('{"t":"hack"}'), null);
  assert.equal(parseEngineMessage('{"t":"reward","amount":"9"}'), null);
  assert.deepEqual(parseEngineMessage('{"t":"ad","amount":9}'), { t: 'ad', amount: 9 });
  let got: { mode: string; save: string } | undefined;
  const w = { HOST: { start: (c: typeof got) => (got = c) } };
  new Function('window', 'HOST', startScript('duel', { n: "a'\"</script>\u2028" }, 'en'))(w, w.HOST);
  assert.equal(JSON.parse(got!.save).n, "a'\"</script>\u2028");
});
test('dil: varsayilan ingilizce, telefon turkceyse turkce', () => {
  assert.equal(APP_LANG, 'tr');
  assert.deepEqual(Object.keys(STRINGS.en), Object.keys(STRINGS.tr));
  assert.equal(translate('en', 'bolts', 1500), '1,500 bolts');
});
