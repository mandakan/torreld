// Unit tests for src/framework/assess-core.js: the ladder and the scoring.
// Run: node --test tests/assess-core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = { TORRELD: {} };
vm.runInNewContext(readFileSync(new URL('../src/framework/assess-core.js', import.meta.url), 'utf8'),
  { window, Date, Math, JSON, Array, Object, isFinite });
const A = window.TORRELD.assessCore;
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));

// Feed a ladder a string of reps: "c" clean, "x" not clean.
const run = (id, reps) => { const l = A.ladder(id); for (const ch of reps) A.rep(l, ch === 'c'); return l; };
const res = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? { par: v, over: false } : v]));

test('four clean pass a rung, and the next is one step faster', () => {
  const l = run('press', 'cccc');
  assert.equal(l.rung, 'pass');
  assert.equal(l.par, 0.65);
  assert.equal(l.done, false);
  assert.equal(A.repInRung(l), 1);
});

test('a rung passes with one rep not clean among five', () => {
  assert.equal(run('ready', 'cxccc').par, 1.4);
  assert.equal(run('ready', 'ccxcc').par, 1.4);
});

test('two not clean fail the rung as soon as they are certain', () => {
  const l = run('ready', 'cccc' + 'xx');
  assert.equal(l.done, true);
  assert.equal(l.reps, 6);
  same(l.result, { par: 1.5, over: false });
});

test('the result is the last rung passed', () => {
  same(run('press', 'cccc' + 'cccc' + 'cxx').result, { par: 0.65, over: false });
});

test('a failed first rung walks slower until one passes, then stops there', () => {
  const l = run('draw', 'xx' + 'xcx' + 'cccc');
  assert.equal(l.done, true);
  same(l.result, { par: 2.2, over: false });
});

test('three slower rungs at most, then the result is over the slowest par tried', () => {
  const l = run('draw', 'xx' + 'xx' + 'xx');
  assert.equal(l.done, false);
  assert.equal(l.par, 2.3);
  A.rep(l, false); A.rep(l, false);
  same(l.result, { par: 2.3, over: true });
});

test('a ladder never goes below its floor', () => {
  const l = run('press', 'cccc'.repeat(20));
  assert.equal(l.done, true);
  same(l.result, { par: 0.3, over: false });
  assert.equal(l.reps, 4 * 9);                     // 0.70 down to 0.30 in steps of 0.05
});

test('reps after the end change nothing', () => {
  const l = run('ready', 'xx' + 'cccc');
  const before = JSON.stringify(l);
  A.rep(l, true);
  assert.equal(JSON.stringify(l), before);
});

test('each element is isolated by its subtraction', () => {
  const rows = A.rows(res({ press: 0.5, ready: 1.1, draw: 1.5, transition: 0.9, reload: 2.4 }));
  same(rows.map((r) => [r.id, r.cost, r.leak]), [
    ['press', 0.5, 0.1],            // (0.50 - 0.40) x 1
    ['presentation', 0.6, 0.8],     // (0.60 - 0.40) x 4
    ['holster', 0.4, 0.2],          // (0.40 - 0.20) x 1
    ['transition', 0.4, 2.4],       // (0.40 - 0.20) x 12
    ['reload', 1.9, 0.6],           // (1.90 - 1.60) x 2
  ]);
  const p = A.pick(res({ press: 0.5, ready: 1.1, draw: 1.5, transition: 0.9, reload: 2.4 }));
  assert.equal(p.id, 'transition');
  assert.equal(p.pack, 'transitions');
});

test('a cost under its target, or negative, reads as no leak', () => {
  const rows = A.rows(res({ press: 0.6, ready: 0.5, transition: 0.7 }));
  same(rows.map((r) => [r.id, r.cost, r.leak]), [['press', 0.6, 0.2], ['presentation', -0.1, 0], ['transition', 0.1, 0]]);
});

test('a skipped draw leaves the holster row out; the short test has three rows', () => {
  same(A.rows(res({ press: 0.5, ready: 1.1, transition: 0.9, reload: 2.4 })).map((r) => r.id), ['press', 'presentation', 'transition', 'reload']);
  same(A.rows(res({ press: 0.5, ready: 1.1, transition: 0.9 })).map((r) => r.id), ['press', 'presentation', 'transition']);
  same(A.plan({ short: true, holster: true }), ['press', 'ready', 'transition']);
  same(A.plan({ short: false, holster: false }), ['press', 'ready', 'transition', 'reload']);
  same(A.plan({ short: false, holster: true }), ['press', 'ready', 'draw', 'transition', 'reload']);
});

test('no leak at all points at Movement', () => {
  same(A.pick(res({ press: 0.4, ready: 0.8, draw: 1.0, transition: 0.6, reload: 2.0 })), { none: true, pack: 'movement' });
});

test('a tie goes to the element that comes up more often in a stage', () => {
  // press leaks (0.52 - 0.40) x 1 = 0.12; transition leaks (0.21 - 0.20) x 12 = 0.12
  const r = res({ press: 0.52, transition: 0.73 });
  same(A.rows(r).map((x) => x.leak), [0.12, 0.12]);
  assert.equal(A.pick(r).id, 'transition');
});

test('a test that never passed a rung points at its own program', () => {
  const r = res({ press: 0.5, ready: 1.0, transition: 1.6, reload: { par: 3.8, over: true } });
  assert.equal(A.pick(r).id, 'reload');             // the transition leak is larger, the reload is unknown
  assert.equal(A.pick(r).over, true);
});

test('the change since an earlier test is in the element, not the par', () => {
  const before = res({ press: 0.6, ready: 1.3 }), now = res({ press: 0.5, ready: 1.0 });
  assert.equal(A.change(now, before, 'press'), -0.1);
  assert.equal(A.change(now, before, 'presentation'), -0.2);
  assert.equal(A.change(now, before, 'reload'), null);
  assert.equal(A.change(now, null, 'press'), null);
});

test('the stored list keeps well formed tests, one an id, oldest first', () => {
  const good = (id, at) => ({ id, at, v: 1, short: false, results: { press: { par: 0.5, over: false }, junk: { par: 1 } } });
  const list = A.cleanTests([good('b', 2), good('a', 1), good('b', 9), { id: 'c', at: 3, results: { press: { par: 'x' } } }, null]);
  same(list.map((x) => x.id), ['a', 'b']);
  same(Object.keys(list[0].results), ['press']);
  assert.equal(A.cleanTests('nope').length, 0);
});

test('the next test is four weeks on', () => {
  const at = new Date(2026, 11, 21, 10).getTime();
  const d = new Date(A.retestAt(at));
  same([d.getFullYear(), d.getMonth(), d.getDate()], [2027, 0, 18]);
});
