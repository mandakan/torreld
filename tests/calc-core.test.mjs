// Unit tests for src/framework/calc-core.js: what a choice on a stage is worth.
// Run: node --test tests/calc-core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = { TORRELD: {} };
vm.runInNewContext(readFileSync(new URL('../src/framework/calc-core.js', import.meta.url), 'utf8'),
  { window, Math, Array, Object });
const C = window.TORRELD.calcCore;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const row = (rows, id) => rows.find((r) => r.id === id);

test('the hit factor is points over time, and nothing without either', () => {
  near(C.hitFactor(100, 20), 5);
  assert.equal(C.hitFactor(0, 20), 0);
  assert.equal(C.hitFactor(100, 0), 0);
});

test('a paper target counts its best two hits', () => {
  assert.equal(C.paper(['A', 'A'], 'minor'), 10);
  assert.equal(C.paper(['A', 'C'], 'minor'), 8);
  assert.equal(C.paper(['A', 'C'], 'major'), 9);
  assert.equal(C.paper(['C', 'D', 'A'], 'minor'), 8);     // the D is dropped
  assert.equal(C.paper(['A', 'A', 'M'], 'minor'), 10);    // a miss past two hits costs nothing
});

test('each hit short of two is a miss', () => {
  assert.equal(C.paper(['A', 'M'], 'minor'), -5);
  assert.equal(C.paper([], 'minor'), -20);
  assert.equal(C.paper(['M', 'M'], 'major'), -20);
});

test('what a make-up gains, by power factor', () => {
  assert.equal(C.gained(['A', 'C'], ['A'], 'minor'), 2);
  assert.equal(C.gained(['A', 'C'], ['A'], 'major'), 1);
  assert.equal(C.gained(['A', 'D'], ['A'], 'minor'), 4);
  assert.equal(C.gained(['A', 'D'], ['A'], 'major'), 3);
  assert.equal(C.gained(['A', 'M'], ['A'], 'minor'), 15);
  assert.equal(C.gained(['A', 'C'], ['C'], 'minor'), 0);  // a second C changes nothing
});

test('the rows at 100 points in 20 s, minor', () => {
  const r = C.rows(100, 20, 'minor', 1);
  assert.equal(JSON.stringify(r.map((x) => x.gain)), '[2,4,15,10,40]');
  near(row(r, 'c').under, 0.4);
  near(row(r, 'd').under, 0.8);
  near(row(r, 'miss').under, 3);
  near(row(r, 'bonus').under, 2);
  near(row(r, 'left').under, 8);
});

test('major makes a C and a D worth less to make up', () => {
  const r = C.rows(100, 20, 'major', 1);
  near(row(r, 'c').under, 0.2);
  near(row(r, 'd').under, 0.6);
  near(row(r, 'miss').under, 3);
});

test('a chance scales the time a choice may cost', () => {
  near(C.worthUnder(10, 5, 0.8), 1.6);
  near(row(C.rows(100, 20, 'minor', 0.6), 'c').under, 0.24);
  assert.equal(C.worthUnder(10, 0, 1), 0);
});

// The claim the page makes: a choice raises the hit factor exactly when it
// costs less than worthUnder says. Checked across a spread of stages.
test('under the limit the hit factor rises, over it the hit factor falls', () => {
  for (const [p, t] of [[40, 6], [100, 20], [160, 38], [75, 9.5]]) {
    for (const g of [1, 2, 4, 10, 15, 40]) {
      for (const ch of [1, 0.8, 0.6]) {
        const hf = C.hitFactor(p, t), lim = C.worthUnder(g, hf, ch);
        assert.ok(C.withChoice(p, t, g, lim * 0.95, ch) > hf, `under: ${p}/${t} +${g}`);
        assert.ok(C.withChoice(p, t, g, lim * 1.05, ch) < hf, `over: ${p}/${t} +${g}`);
        near(C.withChoice(p, t, g, lim, ch), hf);
      }
    }
  }
});

test('the hit factor a make-up pays under', () => {
  const at = (g, c) => C.paysUnder(g, c).toFixed(1);
  assert.equal(at(2, 0.3), '6.7');   // C, minor
  assert.equal(at(4, 0.8), '5.0');   // D, minor
  assert.equal(at(15, 3), '5.0');    // a miss
  assert.equal(C.paysUnder(10, 0), 0);
});

test('paysUnder and worthUnder are the same limit', () => {
  for (const g of [1, 2, 4, 15]) for (const c of [0.3, 0.8, 3]) near(C.worthUnder(g, C.paysUnder(g, c, 0.8), 0.8), c);
});

test('the answer is read from the printed tenths, and close is even', () => {
  assert.equal(C.answer(1.1, 0.7), 'yes');
  assert.equal(C.answer(0.5, 0.7), 'no');
  assert.equal(C.answer(1.06, 1.1), 'even');   // both print as 1.1
  assert.equal(C.answer(3.9, 3.8), 'even');    // a tenth of nearly four
  assert.equal(C.answer(0.8, 0.9), 'no');      // a tenth of nearly one
});
