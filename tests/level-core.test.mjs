// Unit tests for src/framework/level-core.js: what Stage math says about the four levels.
// Run: node --test tests/level-core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = { TORRELD: {} };
for (const f of ['calc-core.js', 'level-core.js']) {
  vm.runInNewContext(readFileSync(new URL(`../src/framework/${f}`, import.meta.url), 'utf8'), { window, Math, Array, Object });
}
const C = window.TORRELD.calcCore, V = window.TORRELD.levelCore;
const L = [...V.LEVELS], NEW = L[0], PRO = L[3];
const gain = (id) => C.CHOICES.find((c) => c.id === id).gain('minor');
const under = (id, sec) => C.paysUnder(gain(id), sec);

test('a better level is quicker at every shot', () => {
  for (let i = 1; i < L.length; i++) for (const k of ['on', 'back', 'run', 'pair']) assert.ok(L[i][k] < L[i - 1][k], `${L[i].id} ${k}`);
  for (const l of L) assert.ok(l.on < l.back && l.back < l.run, l.id);
});

test('the stage counted with is between the slow and the fast one, and slowTime is the slow one', () => {
  for (const l of L) {
    assert.ok(l.slow < V.rate(l) && V.rate(l) < l.fast, l.id);
    assert.ok(Math.abs(l.points / l.slowTime - l.slow) < 0.06, l.id);
  }
});

test('a D made up while still there pays on every stage, at every level', () => {
  for (const l of L) assert.ok(under('d', l.on) > l.fast, l.id);
});

test('a C pays on the slower stages at most', () => {
  for (const l of L) {
    assert.ok(under('c', l.on) > l.slow * 0.9, l.id);
    assert.ok(under('c', l.on) < l.fast, l.id);
  }
});

test('running back for a miss pays on all of New\'s stages, on hardly any of Pro\'s, and under 4 is about the limit', () => {
  assert.ok(under('miss', NEW.run) > NEW.fast);
  assert.ok(under('miss', PRO.run) < PRO.slow + 0.3);
  for (const l of L) assert.ok(under('miss', l.run) > 3.7 && under('miss', l.run) < 5, l.id);
});

test('a second of waiting for a disappearing target wins for New and loses for Pro; with no wait it pays for all', () => {
  const net = (l, wait) => gain('bonus') - (l.pair + wait) * V.rate(l);
  assert.ok(net(NEW, 1) > 1 && net(PRO, 1) < -1);
  for (const l of L) assert.ok(net(l, 0) > 4, l.id);
});

test('an unknown level is Club, and Club is where the lessons start', () => {
  assert.equal(V.level('x').id, 'club');
  assert.equal(V.now.id, 'club');
});
