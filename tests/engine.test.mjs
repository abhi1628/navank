// Run with: node tests/engine.test.mjs
import assert from 'node:assert/strict';
import * as E from '../assets/js/engine.js';

let passed = 0;
const t = (name, fn) => {
  fn();
  passed++;
  console.log('ok  ', name);
};

t('reduce chain keeps steps', () => {
  assert.deepEqual(E.reduceChain(29), [29, 11, 2]);
  assert.deepEqual(E.reduceChain(7), [7]);
});

t('driver', () => {
  assert.equal(E.driver(29).value, 2);
  assert.equal(E.driver(19).value, 1);
  assert.equal(E.driver(5).value, 5);
});

t('conductor sums every digit', () => {
  // 16/08/1990 -> 1+6+0+8+1+9+9+0 = 34 -> 7
  const c = E.conductor(16, 8, 1990);
  assert.equal(c.total, 34);
  assert.equal(c.value, 7);
});

t('kua male/female, standard table values', () => {
  assert.equal(E.kua(10, 6, 1990, 'male').value, 1);
  assert.equal(E.kua(10, 6, 1990, 'female').value, 8); // 5 becomes 8
  assert.equal(E.kua(10, 6, 1985, 'male').value, 6);
  assert.equal(E.kua(10, 6, 1985, 'female').value, 9);
  assert.equal(E.kua(10, 6, 2000, 'male').value, 9);
  assert.equal(E.kua(10, 6, 2000, 'female').value, 6);
  assert.equal(E.kua(10, 6, 1987, 'male').value, 4);
  assert.equal(E.kua(10, 6, 1996, 'male').value, 4);
  // male 5 -> 2 : year reducing to 6 (e.g. 1986: 24 -> 6, 11-6 = 5)
  assert.equal(E.kua(10, 6, 1986, 'male').value, 2);
});

t('kua uses previous solar year before 4 Feb', () => {
  const k = E.kua(20, 1, 1991, 'male');
  assert.equal(k.solarYear, 1990);
  assert.equal(k.value, 1);
  assert.equal(E.kua(4, 2, 1991, 'male').solarYear, 1991);
});

t('grid: vedic adds driver only for two non-zero-digit days', () => {
  const core = { driver: E.driver(16), conductor: E.conductor(16, 8, 1990), kua: E.kua(16, 8, 1990, 'male') };
  const g = E.buildGrid({ d: 16, m: 8, y: 1990 }, core, 'vedic');
  // date digits 1,6,8,1,9,9 + driver 7 + conductor 7 + kua 1
  assert.equal(g.counts[1], 3);
  assert.equal(g.counts[7], 2);
  assert.equal(g.counts[9], 2);
  assert.equal(g.counts[5], 0);

  const core20 = { driver: E.driver(20), conductor: E.conductor(20, 8, 1990), kua: null };
  const g20 = E.buildGrid({ d: 20, m: 8, y: 1990 }, core20, 'vedic');
  assert.equal(g20.added.driver, false);

  const gc = E.buildGrid({ d: 16, m: 8, y: 1990 }, core, 'classical');
  assert.equal(gc.counts[7], 0);
  assert.equal(gc.counts[1], 2);
});

t('planes', () => {
  const counts = { 1: 1, 2: 0, 3: 0, 4: 1, 5: 1, 6: 1, 7: 0, 8: 0, 9: 0 };
  const p = E.analysePlanes(counts);
  assert.equal(p.find((x) => x.id === 'golden').status, 'full');
  assert.equal(p.find((x) => x.id === 'mental').status, 'partial');
  assert.equal(p.find((x) => x.id === 'action').status, 'partial');
});

t('chaldean name', () => {
  // A=1 M=4 I=1 T=4 -> 10
  const n = E.nameNumber('Amit');
  assert.equal(n.total, 10);
  assert.equal(n.value, 1);
  assert.equal(n.compound, 10);
  assert.equal(E.nameNumber('  '), null);
});

t('relations', () => {
  assert.equal(E.relation(1, 8).verdict, 'opposed');
  assert.equal(E.relation(1, 3).verdict, 'friendly');
  assert.equal(E.relation(2, 8).verdict, 'strained');
  assert.equal(E.relation(5, 5).verdict, 'same');
});

t('personal year', () => {
  // 16/08 in 2026 -> 7 + 8 + 10 = 25 -> 7
  assert.equal(E.personalYear(16, 8, 2026).value, 7);
});

t('flags', () => {
  const r = E.compute({ name: 'Test', d: 19, m: 2, y: 1992, gender: 'male' });
  assert.ok(r.flags.karmic.some((k) => k.where === 'driver' && k.n === 19));
});

t('invalid dates rejected', () => {
  assert.equal(E.isValidDate(31, 2, 2000), false);
  assert.equal(E.isValidDate(29, 2, 2000), true);
  assert.equal(E.isValidDate(29, 2, 1900), false);
});

console.log(`\n${passed} passed`);
